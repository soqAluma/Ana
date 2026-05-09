import { HttpsProxyAgent } from "https-proxy-agent";
import { ProxyAgent, fetch as undiciFetch } from "undici";

const NOWPAYMENTS_BASE = "https://api.nowpayments.io/v1";

function buildFetchFn(): typeof globalThis.fetch {
  const proxyUrl = process.env.HTTPS_PROXY_URL || process.env.HTTP_PROXY_URL;
  if (!proxyUrl) {
    return globalThis.fetch;
  }

  const dispatcher = new ProxyAgent(proxyUrl);

  return (input, init) =>
    undiciFetch(input as Parameters<typeof undiciFetch>[0], {
      ...(init as object),
      dispatcher,
    }) as unknown as Promise<Response>;
}

const proxiedFetch = buildFetchFn();

export async function nowPaymentsFetch(
  path: string,
  apiKey: string,
  options: RequestInit = {}
): Promise<Response> {
  return proxiedFetch(`${NOWPAYMENTS_BASE}${path}`, {
    ...options,
    headers: {
      "x-api-key": apiKey,
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });
}
