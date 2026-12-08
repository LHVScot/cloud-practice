// Функция Calculator из задания 1.3.
// Адрес: /api/calculator?a=5&b=3&op=add  ->  8
export default async (req) => {
  const params = new URL(req.url).searchParams;
  const a = parseFloat(params.get("a"));
  const b = parseFloat(params.get("b"));
  const op = params.get("op");

  const headers = { "Content-Type": "text/plain; charset=utf-8" };

  if (Number.isNaN(a) || Number.isNaN(b)) {
    return new Response("Укажите числа: ?a=5&b=3&op=add", { status: 400, headers });
  }

  let result;
  if (op === "add") result = a + b;
  else if (op === "subtract") result = a - b;
  else if (op === "multiply") result = a * b;
  else {
    return new Response("op должен быть add, subtract или multiply", { status: 400, headers });
  }

  return new Response(String(result), { headers });
};

export const config = { path: "/api/calculator" };
