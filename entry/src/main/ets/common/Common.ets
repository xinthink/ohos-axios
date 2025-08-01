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
import { Log, Demo_config } from '../types/types'

const LOG: Log = {
  TAG: '[tpc].[axios]',
  DOMAIN: 0x0001
}
const HOST_IP = '';
const PORT_HTTP = 4000;
const PORT_ONEWAY = 4001;
const PORT_HAS_PSW = 4002;
const PORT_NO_PSW = 4003;
const PORT_PROXY = 8005;

const DEMO_CONFIG: Demo_config = {
  baseUrl: `http://${HOST_IP}:${PORT_HTTP}`, // 基础请求地址
  getUrl: '/tpc/get', // get请求地址
  postUrl: '/tpc/post', // post请求地址
  putUrl: '/tpc/put', // put请求地址
  deleteUrl: '/tpc/delete', // delete请求地址
  downloadUrl: '/tpc/download/blue.jpg', // 下载地址
  uploadUrl: '/tpc/upload', // 上传地址
  certificate_pin: 'https://www.baidu.com/', //证书锁定的请求路径
  clientCert_oneWayAuth: `https://${HOST_IP}:${PORT_ONEWAY}/tpc/get`, // 单向校验请求路径
  clientCert_hasPsw: `https://${HOST_IP}:${PORT_HAS_PSW}/tpc/get`, // 双向校验有密码请求地址
  clientCert_noPsw: `https://${HOST_IP}:${PORT_NO_PSW}/tpc/get`, // 双向校验无密码请求地址
  proxyHttps: 'https://www.baidu.com/', //https代理请求地址
  proxyHttp: 'http://www.baidu.com/', //http代理请求地址
  host: HOST_IP, //代理host
  port: PORT_PROXY, //代理post
  psw: '123456', //证书校验密码
}
export { LOG, DEMO_CONFIG }