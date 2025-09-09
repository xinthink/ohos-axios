# node service

| 端口号  | 类型            |
|------|---------------|
| 4000 | http服务器       |
| 4001 | 基础https服务器      |
| 4002 | 带密码tls双向校验服务器 |
| 4003 | 无密码tls双向校验服务器    |


## 运行示例

> 安装node

> 安装依赖

```bash
npm i
```

> 安装证书

```
需在服务器根目录下传入证书文件: ca证书/服务器证书
```
| 文件夹名称 | 对应服务器类型       |
|-------|---------------|
| cert  | 基础https服务器    |
| cert_password  | 带密码tls双向校验服务器 |
| cert_no_password  | 无密码tls双向校验服务器 |
| cert_tlsOptions  | TLS选项服务器 |
| cert_http2  | HTTP/2服务器 |

> 生成证书

可以使用提供的脚本自动生成所有测试证书：

```bash
./generate-certificates.sh
```

该脚本会生成所有必需的证书文件，包括CA证书和服务器证书。

> 运行服务器

```bash
npm run start
```

## 访问主页
在chrome浏览器中输入`http://localhost:4000`访问主页。

> 注意：现已移除`blue.jpg`文件，请自行将任意文件拷贝至`public`文件夹下，进行测试。

> `http://localhost:4000/tpc/get`发送get请求。

> `http://localhost:4000/tpc/patch`发送patch请求。

> `http://localhost:4000/tpc/post`发送post请求。

> `http://localhost:4000/tpc/put`发送put请求。

> `http://localhost:4000/tpc/delete`发送delete请求。

> `http://localhost:4000/tpc/getDelay`发送一个8s后返回数据的请求。

> `http://localhost:4000/tpc/redirect`发送重定向的请求。

> `http://localhost:4000/tpc/upload`发送上传请求。

> `http://localhost:4000/tpc/download`发送下载请求。请将下载的文件放在upload目录下。
