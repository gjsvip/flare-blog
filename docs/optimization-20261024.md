# 全站优化记录（2026-10-24 18:20）

> 本轮原则：先评估、看文档、合理才做。全部变更通过 CF 官方 API，zone 级生效覆盖所有子域（www/api/media/stats/dujiecone）。

## 一、已生效（API 验证通过）

### 提速组
| 设置 | 值 | 说明 |
|---|---|---|
| HTTP/3 (QUIC) | on | 移动端弱网握手加速 |
| 0-RTT | on | 回访用户 TLS 握手省 1 RTT |
| Early Hints | on | 103 预加载关键资源 |
| Brotli | on | 压缩率优于 gzip |
| TLS 1.3 | on | 更快更安全 |
| Always Online | on | 源站故障时提供边缘快照 |

### 安全组
| 设置 | 值 | 说明 |
|---|---|---|
| Min TLS | 1.2 | 禁用不安全旧协议 |
| Automatic HTTPS Rewrites | on | 混合内容自动修 |
| Always Use HTTPS | on | 强制 HTTPS |
| Opportunistic Encryption | on | |
| Security Level | medium | 新站合理档位（此前 high 曾误封）|
| Browser Integrity Check | **off** | 对特殊 UA 爬虫最大放行（1010 元凶）|
| **DMARC** | `_dmarc TXT v=DMARC1; p=quarantine; adkim=s; aspf=s; rua=mailto:3450211748@qq.com` | 防伪造 520691.xyz 发件（配合 Resend SPF/DKIM）|
| **CAA ×3** | issue: letsencrypt.org / pki.goog / ssl.com | 仅允许 CF Universal SSL 三家 CA 签发 |
| **DNSSEC** | 已激活（pending，等 DS 发布） | 防DNS劫持 |

### 图片/统计链路
- 图床 media.520691.xyz 同 zone，上述优化**天然全覆盖**（联动达成）；封面本身 ≤20KB WebP
- Umami 同域代理埋点（/stats.js）、Clarity 已接入——两者均受益于 HTTP/3/0-RTT

## 二、手动项（Dashboard 30秒操作，API 此计划不开放）

1. **Tiered Cache**：Caching → Tiered Cache → 开 Smart（API 10405）
2. **HSTS**：SSL/TLS → Edge Certificates → HSTS（API 1006；建议 3 个月 + includeSubDomains，勿勾 preload）
3. **登录限流**：Security → Rate limiting rules → 同 IP 对 `/api/auth/*` 60 秒 20 次 block 10 分钟（API not_found）
4. **DNSSEC DS 发布**：去 520691.xyz 注册商填 DS 记录：
   ```
   520691.xyz. 3600 IN DS 2371 13 2 E545D140C0789B6AD16BBD13D257AFFB6B3284E85F39E2BD358177F764E84DAC
   ```

## 三、评估后不做的（附理由）

- CF Images 转换：封面已全部 ≤20KB WebP，收益边际极小
- HTML Edge 缓存：flare 动态 SSR + cookie 处理，盲加缓存有串号风险
- Worker 保活 cron：冷启动毫秒级，浪费额度
- Bot Fight Mode：会误伤正常爬虫（此前实测）
- 图床双桶合并：会断已发布封面 URL，得不偿失

## 四、备份快照（本目录）

`backup/*.json`：D1 全 16 表导出（posts 35 / comments 1 / user 2 / tags 73 / categories 11 / media 30 / post_tags 113 / ...），导出时间 2026-10-24T18:20+08:00。
恢复姿势：读 JSON → 按 D1 schema 重灌（注意时间戳是秒级！参考项目记忆卡踩坑档案）。
