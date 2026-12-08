// HTTP-функция: аналог Azure Functions с HTTP-триггером.
// Адрес: /api/hello?name=Алексей
export default async (req) => {
  const name = new URL(req.url).searchParams.get("name") || "мир";
  return new Response(`Привет, ${name}!`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};

export const config = { path: "/api/hello" };
