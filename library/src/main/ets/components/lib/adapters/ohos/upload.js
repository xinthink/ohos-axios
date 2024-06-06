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

'use strict';

import buildURL from '../../../lib/helpers/buildURL.js';
import settle from "../../../lib/core/settle";
import AxiosError from '../../../lib/core/AxiosError';
import buffer from '@ohos.buffer';
import util from '@ohos.util';
import { setOptions, judgeMaxContentLength } from './index';

const part = '/data/storage/';

/**
 * 根据已知文件路径，获取文件名。例如输入: internal://cache/temp.jpg, 输出: temp.jpg
 * path: 文件路径
 */
function getFileNameByPath(path) {
    let index = path.lastIndexOf("/");
    let fileName = path.substr(index + 1);
    return fileName;
}

/**
 * 获取 file：  name、contentType、remoteFileName、data、 filePath
 * 1.如果是uri，filePath 直接赋值
 * 2.如果是ArrayBuffer，data 直接赋值，若有option给remoteFileName赋值
 * 3.如果是字符， 存入临时变量data[]，然后给remoteFileName 赋值
 * @param requestData
 * @param reject
 */
function getFileList(requestData, reject, cacheDir) {
    let files = [];
    let data = [];
    requestData.forEach((value, key, option) => {
        // 如果data为空，则必须设置filePath
        if (typeof (value) === 'string' && value.indexOf('internal://') == 0 && cacheDir) { // uri
            // 1、兼容：internal:// + context
            let filename = option && option.filename ? option.filename : getFileNameByPath(value)
            let type = option && option.type ? option.type : getType(filename)
            let restStr = value.split('internal://')[1]
            let defaultDir = cacheDir.split('/cache')[0]
            files.push({
                name: key,
                contentType: type,
                remoteFileName: filename,
                data: '',
                filePath: defaultDir + '/' + restStr
            })
        } else if (typeof (value) === 'string' && value.indexOf(part) == 0) {
            let filename = option && option.filename ? option.filename : getFileNameByPath(value)
            let type = option && option.type ? option.type : getType(filename)
            files.push({
                name: key,
                contentType: type,
                remoteFileName: filename,
                data: '',
                filePath: value
            })
        } else if (value instanceof ArrayBuffer) { // ArrayBuffer
            // 如果data有值，则filePath不会生效
            let defaultName = "default" + Date.now();
            let filename = !option ? defaultName : (typeof (option) === 'string') ? option : (option.filename ? option.filename : defaultName);
            let type = option && option.type ? option.type : ''
            let contentType = getType(filename)
            files.push({
                name: key,
                contentType: type || contentType || '',
                remoteFileName: filename,
                data: value,
                filePath: ''
            })
        } else {
            data.push({
                name: key,
                value: value
            });
        }
    })
    const fileItem = files[0];
    if (data && data.length) {
        let filename = data[0].value;
        if (isValidFileName(filename)) {
            let contentType = getType(filename);
            files[0].contentType = contentType;
            fileItem.contentType = contentType;
        }
    }
    const fileParamValid = fileItem && fileItem.name && fileItem.contentType && (fileItem.data || fileItem.filePath);
    if (fileItem && !fileParamValid) {
        return reject(new AxiosError('The file operation failed with error params', AxiosError.ERR_BAD_OPTION, null, null, null));
    }
    return {
        files: files,
        data: data
    }
}
/**
 * 判断是否为文件名
 * str: 文件名
 */
function isValidFileName(str) {
    // Windows文件路径格式
    var windowsPattern = /^[a-zA-Z]:\\\\[^\\\\]*\\\\[^\\\\]*\\\\.[^\\\\]*$/;
    // Unix文件路径格式
    var unixPattern = /^[a-zA-Z0-9._-]+(\\.[a-zA-Z0-9._-]+)*$/;

    // 使用正则匹配，返回布尔值
    return windowsPattern.test(str) || unixPattern.test(str);
}


/**
 * 根据已知文件路径，获取后缀名
 * path: 文件路径
 */
function getType(filename) {
    if (!filename) return ''
    let index = filename.lastIndexOf(".");
    let type = index > -1 ? filename.substr(index) : '';
    return type;
}

/**
 * 上传
 * @param config 配置项
 * @param resolve
 * @param reject
 */
async function upload(httpConfig, resolve, reject) {
    const { httpRequest, fullPath, config } = httpConfig;
    const requestData = config.data;
    // 构建upload请求参数
    let context = config.context;
    let cacheDir = '';
    if (context && context.cacheDir) {
        cacheDir = context.cacheDir;
    }
    let list = getFileList(requestData, reject, cacheDir);
    let options = setOptions(config, options => {
        options.multiFormDataList = list.files;
        options.extraData = list.data;
    });
    // 发送upload请求
    try {
        let responseHeader = null;
        // 用于订阅HTTP流式响应数据接收事件
        let dataFul = [];
        httpRequest.on("headersReceive", (header) => {
            responseHeader = header;
            const totalSize = Number(header['content-length']);
            if (totalSize) {
                judgeMaxContentLength(totalSize, config, reject, httpRequest, (valid) => {
                    // 校验失败，移除监听
                    if (!valid) {
                        removeEvent(httpRequest);
                    }
                });
            }
        });
        // 用于订阅HTTP流式响应数据接收进度事件
        httpRequest.on('dataReceiveProgress', ({receiveSize,totalSize}) => {
            if (typeof config.onUploadProgress === 'function') {
                config.onUploadProgress({
                    loaded: receiveSize,
                    total: totalSize
                })
            }
        });
        httpRequest.on('dataReceive', (arrayBuffer) => {
            let data = buffer.from(arrayBuffer);
            dataFul.push(data);
        });
        // 用于订阅HTTP流式响应数据接收完毕事件
        httpRequest.on('dataEnd', () => {
            removeEvent(httpRequest);
            let fullBuffer = buffer.concat(dataFul);
            let res = null;
            if (responseHeader) {
                if (responseHeader['content-type'] === 'gzip' || responseHeader['content-type'] === 'application/octet-stream') {
                    res = fullBuffer.buffer;
                } else {
                    if (options.expectDataType === 0) { // string
                        res = fullBuffer.toString('utf8');
                    } else if (options.expectDataType === 1) { // arraybuffer
                        res = fullBuffer.buffer;
                    } else { // object
                        let textDecoder = util.TextDecoder.create('utf-8', { ignoreBOM: true });
                        let dest = new Uint8Array(fullBuffer.buffer);
                        let resStr = textDecoder.decodeWithStream(dest);
                        res = JSON.parse(resStr);
                    }
                }
                const resultData = responseHeader.body ? responseHeader.body : res ? res : 'upload success!';
                let response = {
                    data: resultData,
                    status: 200,
                    statusText: "",
                    headers: responseHeader || '',
                    config: config,
                    request: httpRequest
                };
                settle(function _resolve(value) {
                    resolve(value);
                }, function _reject(err) {
                    reject(err);
                }, response);
            }
        });
        // 填写http请求的url地址，可以带参数也可以不带参数。URL地址需要开发者自定义。GET请求的参数可以在extraData中指定
        httpRequest.requestInStream(buildURL(fullPath, config.params, config.paramsSerializer), options,
            (err, data) => {
                if (!err) {
                } else {
                    removeEvent(httpRequest);
                    let {message,code} = err;
                    reject(new AxiosError(message || '', code || 0, config, null, null));
                }
            }
        )
    } catch (err) {
        reject(new AxiosError(err, AxiosError.ERR_BAD_OPTION_VALUE, config, null, null));
    }
}

// 移除监听
const removeEvent = (httpRequest) => {
    httpRequest.off('headersReceive');
    // 取消订阅HTTP流式响应数据接收事件
    httpRequest.off('dataReceive');
    // 取消订阅HTTP流式响应数据接收进度事件
    httpRequest.off('dataReceiveProgress');
    httpRequest.off('dataEnd');
    // 当该请求使用完毕时，调用destroy方法主动销毁
    httpRequest.destroy();
}

export default upload