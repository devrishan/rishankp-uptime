export const paths = ["/", "/blog", "/blog/admin-blogger-server-proxy-optimistic-locks-and-inert-html-import"];

/** Read the complete response so a stall after headers still counts. */
export async function checkPage(path, request = fetch, timeout = 10000) {
  const start = performance.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  let status = 0;
  let result = "connection";
  try {
    const response = await request("https://rishankp.engineer" + path, {
      signal: controller.signal, redirect: "manual", cache: "no-store", credentials: "omit",
    });
    status = response.status;
    const html = await response.text();
    result = status !== 200 ? "http" : /<h1[\s>]/i.test(html) ? "ok" : "content";
  } catch {
    if (controller.signal.aborted) result = "timeout";
  } finally {
    clearTimeout(timer);
  }
  return { path, status, result, ms: Math.round(performance.now() - start) };
}

