/*
 * The MIT License (MIT)
 * Copyright (C) 2023 Huawei Device Co., Ltd.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 */

import http from './http.js'
import download from './download.js'
import upload from './upload.js'
import fs from '@ohos.file.fs';
import utils from '../../utils';
import buffer from '@ohos.buffer';
import _http from '@ohos.net.http';
import FormData from '../../env/classes/FormData.js'
import AxiosError from '../../../lib/core/AxiosError'
import buildFullPath from '../../../lib/core/buildFullPath';

const isXHRAdapterSupported = true

export default isXHRAdapterSupported && function (config) {
    return new Promise(function (resolve, reject) {
        if (config.data && config.context
            && config.data instanceof FormData
            && config.method.toUpperCase() === 'POST') {
            // 上传
            upload(config, resolve, reject);
        } else if (config.filePath && config.method.toUpperCase() === 'GET') {
            // 下载。如果文件已存在，则直接返回错误。
            try {
                let cacheDir = config.context && config.context.cacheDir ? config.context.cacheDir : '';
                let filePath = config.filePath
                let path = config.filePath.indexOf(cacheDir) > -1 ?  filePath : `${cacheDir}/${filePath}`

                let res = fs.accessSync(path);
                if(!res){
                    download(config, resolve, reject);
                }else {
                    reject(new AxiosError('The file already exist, please delete the file first!', AxiosError.ERR_BAD_OPTION, null, null, null));
                }
            } catch (err) {
                reject(new AxiosError(err, AxiosError.ERR_BAD_OPTION, null, null, null));
            }
        } else {
            const httpConfig = setHttpConfig(config, reject)
            // 发送请求
            http(httpConfig, resolve, reject);
        }
    })
}
/**
 * @param data 需要计算字节的数据
 */
const calculateLength = (data) => {
    let len = 0;
    if (data) {
        if (typeof data === 'string') {
            // 如果请求体是字符串，直接计算长度
            len = buffer.byteLength(data, 'utf8');
        } else if (buffer.isBuffer(data)) {
            // 如果请求体是Buffer对象，直接获取长度
            len = data.length;
        } else {
            // 对象
            let tmp = data;
            if (utils.isFormData(data)) {
                function formDataToObject(formData) {
                    let object = {};
                    formData.forEach(function (value, key) {
                        object[key] = value;
                    });
                    return object;
                }
                tmp = formDataToObject(data);
            }
            // 如果请求体是对象，将其转换为字符串后计算长度
            len = buffer.byteLength(JSON.stringify(tmp), 'utf8');
        }
    }
    return len;
}
/**
 * @param config 请求配置项
 * @param reject 失败回调
 */
const judgeMaxBodyLength = (config, reject) => {
    // 计算请求体大小
    let requestBodyLength = calculateLength(config.data);
    if (config.maxBodyLength > -1 && requestBodyLength > config.maxBodyLength) {
        return reject(new AxiosError('Request body larger than maxBodyLength limit', AxiosError.ERR_BAD_REQUEST, config));
    }
}
/**
 * @param data 响应数据
 * @param config 请求配置项
 * @param reject 失败回调
 * @param lastRequest 请求实例
 */
const judgeMaxContentLength = (data, config, reject, lastRequest) => {
    // 计算响应大小
    let maxContentLength = calculateLength(data);
    if (config.maxContentLength > -1 && maxContentLength > config.maxContentLength) {
        return reject(new AxiosError(
            'maxContentLength size of ' + config.maxContentLength + ' exceeded',
            AxiosError.ERR_BAD_RESPONSE,
            config,
            lastRequest
        ));
    }
}
/**创建请求任务
 * @param config 请求配置项
 * @param reject 失败回调
 */
const setHttpConfig = (config, reject) => {
    // 每一个httpRequest对应一个http请求任务，不可复用
    let httpRequest = _http.createHttp();
    let fullPath = buildFullPath(config.baseURL, config.url);
    // url校验
    if (!fullPath) {
        return reject(new AxiosError("Cannot read properties of url!", AxiosError.ERR_BAD_OPTION, config, null, null));
    } else if (typeof (fullPath) !== 'string') {
        return reject(new AxiosError("Url type should be character type！", AxiosError.ERR_BAD_OPTION_VALUE, config, null, null));
    }
    // 判断设置的请求体的大小
    judgeMaxBodyLength(config, reject);
    return {
        httpRequest,
        fullPath,
        config
    }
}
export {
    setHttpConfig
}