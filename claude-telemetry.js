"use strict";

/**
 * 在 convert.js 之后运行，优先拦截 Claude Code 使用的两个 Datadog 端点。
 * 精确域名规则对所有应用生效。api.anthropic.com 同时承载模型请求，沿用原分流。
 * https://code.claude.com/docs/en/network-config#network-access-requirements
 */
function main(config) {
  if (!config || !Array.isArray(config.rules)) return config;

  const hosts = ["http-intake.logs.us5.datadoghq.com", "browser-intake-us5-datadoghq.com"];
  const remaining = config.rules.filter((rule) => {
    if (typeof rule !== "string") return true;
    const [type, host] = rule.split(",", 2);
    return (
      type.trim().toUpperCase() !== "DOMAIN" ||
      !hosts.includes((host || "").trim().toLowerCase())
    );
  });

  // CDNResources 有 Datadog 通配规则，AIServices 还会匹配 Claude 进程。
  config.rules = [...hosts.map((host) => `DOMAIN,${host},REJECT`), ...remaining];
  return config;
}

if (typeof globalThis !== "undefined") globalThis.main = main;
if (typeof module !== "undefined" && module.exports) {
  module.exports = main;
  module.exports.main = main;
}
