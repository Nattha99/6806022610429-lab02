// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { listAvailable, borrowItem, returnItem, addItem, removeItem } from "../domain/borrowRules";
import { loadItems, saveItems } from "../data/store";
// CP5–CP6: import ฟังก์ชันที่ต้องใช้เพิ่ม เช่น
// import { listAvailable, borrowItem } from "../domain/borrowRules";
// import { saveItems } from "../data/store";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
// querySelector อาจได้ null และได้ type กว้าง ๆ เป็น Element
// จึงเช็คด้วย instanceof ก่อนใช้ (ห้ามใช้ ! หรือ as)
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
if (!(list instanceof HTMLUListElement)) throw new Error("ไม่พบ <ul id=\"equipment-list\">");
if (!(summary instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"summary\">");
if (!(message instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"message\">");
// CP6: หา #add-form (HTMLFormElement) และ #new-name (HTMLInputElement) แบบเดียวกัน

// ---------- state ----------
// ข้อมูลอยู่ที่ตัวแปรนี้ที่เดียว หน้าจอวาดจากตัวแปรนี้
let items: Equipment[] = loadItems();

// ฟังก์ชันที่ใช้ element ข้างบน เขียนเป็น arrow function (const ... = () => {})
// ถ้าเขียน function render() {...} TS จะฟ้อง 'list' is possibly 'null' ทั้งที่เช็คแล้ว
// เพราะ function ถูกยกขึ้นไปไว้บนสุดของไฟล์ ก่อนบรรทัดที่เช็ค

// ---------- แสดงข้อความ ----------
// ส่งข้อความว่าง "" เพื่อซ่อน
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  const free = listAvailable(current).length;
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${free}`;

  list.replaceChildren(); // ล้างของเก่า

  const makeButton = (text: string, action: string, id: number): HTMLButtonElement => {
    const button = document.createElement("button");
    button.textContent = text;
    button.dataset.action = action;
    button.dataset.id = String(id);
    return button;
  };

  for (const item of current) {
    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent =
      item.status === "available"
        ? `${item.name} · ว่าง`
        : `${item.name} · ${item.borrowedBy ?? "ไม่ทราบ"}ยืม`;
    li.append(label);
    li.append(
      item.status === "available"
        ? makeButton("ยืม", "borrow", item.id)
        : makeButton("คืน", "return", item.id),
    );
    li.append(makeButton("ลบ", "remove", item.id));
    list.append(li);
  }
};

// ---------- CP6 event ----------
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");
if (!(form instanceof HTMLFormElement)) throw new Error("ไม่พบ #add-form");
if (!(input instanceof HTMLInputElement)) throw new Error("ไม่พบ #new-name");

form.addEventListener("submit", (event) => {
  event.preventDefault(); // ไม่อย่างนั้นหน้ารีโหลดแล้ว state หาย
  try {
    items = addItem(items, input.value);
    saveItems(items);
    render(items);
    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

// ผูก listener ที่ list ครั้งเดียว ปุ่มที่ render ใหม่จึงยังกดได้
list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) return;
  const id = Number(button.dataset.id);
  try {
    if (button.dataset.action === "borrow") items = borrowItem(items, id, USER_ID);
    else if (button.dataset.action === "return") items = returnItem(items, id);
    else if (button.dataset.action === "remove") items = removeItem(items, id);
    else return;
    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
