// Работа с хранилищем файлов (аналог Azure Blob Storage + Functions).
//   GET  /api/files        -> список имён файлов (JSON)
//   POST /api/files        -> загрузка файла (поле формы "file")
//   GET  /api/files/<имя>  -> скачать/открыть файл
import { getStore } from "@netlify/blobs";

const MAX_SIZE = 5 * 1024 * 1024; // 5 МБ
const MAX_NAME = 200; // символов в имени файла

// Имя файла превращаем в безопасный ключ (только латиница, цифры, - и _),
// чтобы русские буквы и пробелы в имени ничего не ломали.
const toKey = (name) => Buffer.from(name, "utf8").toString("base64url");
const fromKey = (key) => Buffer.from(key, "base64url").toString("utf8");

export default async (req) => {
  // Контейнер (store) называется "uploads", как в задании.
  const store = getStore({ name: "uploads", consistency: "strong" });
  const url = new URL(req.url);

  if (req.method === "POST") {
    const form = await req.formData();
    const file = form.get("file");
    if (!file || typeof file === "string" || !file.name) {
      return new Response("Файл не выбран", { status: 400 });
    }
    if (file.name.length > MAX_NAME) {
      return new Response("Слишком длинное имя файла", { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return new Response("Файл больше 5 МБ", { status: 413 });
    }
    await store.set(toKey(file.name), await file.arrayBuffer(), {
      metadata: { type: file.type || "application/octet-stream" },
    });
    return Response.json({ ok: true, name: file.name });
  }

  const name = decodeURIComponent(url.pathname.replace(/^\/api\/files\/?/, ""));

  if (name) {
    const item = await store.getWithMetadata(toKey(name), { type: "arrayBuffer" });
    if (!item) return new Response("Файл не найден", { status: 404 });
    return new Response(item.data, {
      headers: {
        "Content-Type": item.metadata?.type || "application/octet-stream",
        "Content-Security-Policy": "sandbox",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  const { blobs } = await store.list();
  return Response.json(blobs.map((b) => fromKey(b.key)));
};

export const config = { path: ["/api/files", "/api/files/*"] };
