"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DatabaseErrorState, DatabaseLoadingState, Icon } from "@components";
import {
  AdminHeader,
  AdminLogoutButton,
  AdministratorsPanel,
  AdminSidebar,
  CategoriesPanel,
  OrderDetails,
  OrdersPanel,
  OverviewPanel,
  ProductsPanel,
  SettingsPanel,
} from "@admin/components";
import type { AdminOrder, AdminProduct, AdminSection } from "@admin/types";
import type { Game } from "@catalog/types";
import { useStoreDatabase } from "@store/use-store-database";
import { storeDatabase } from "@database/client";
import type { StoreSettings } from "@demo/mock-db";
import type { Category } from "@catalog/types";

const primaryButton =
  "flex min-h-12 items-center gap-2 rounded-lg bg-[#354e3a] px-5 text-sm font-medium text-white hover:bg-[#263f2b] focus-visible:ring-2";

export function AdminPage() {
  const router = useRouter();
  const {
    products,
    categories: databaseCategories,
    settings,
    status: databaseStatus,
    error: databaseError,
    refresh,
  } = useStoreDatabase();
  const [page, setPage] = useState<AdminSection>("overview");
  const [role, setRole] = useState<"owner" | "admin">("admin");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(
    "Усі категорії",
  );
  const [status, setStatus] = useState("Усі статуси");
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [adminOrders, setAdminOrders] = useState<AdminOrder[]>([]);

  useEffect(() => {
    void fetch("/api/admin/auth/me")
      .then((response) => response.json() as Promise<{
        user?: { role?: "owner" | "admin" };
      }>)
      .then((payload) => {
        if (payload.user?.role) {
          setRole(payload.user.role);
        }
      })
      .catch(() => setRole("admin"));
  }, []);

  useEffect(() => {
    void fetch("/api/admin/orders")
      .then((response) => response.json() as Promise<{
        orders?: Array<{
          id: number;
          number: string;
          customerName: string;
          phone: string;
          email: string;
          city: string;
          deliveryMethod: "post" | "pickup";
          branch?: string;
          comment?: string;
          subtotal: number;
          discount: number;
          shipping: number;
          total: number;
          status: AdminOrder["status"];
          items: Array<{ productId: number; name: string; price: number; quantity: number }>;
        }>;
      }>)
      .then((payload) => {
        setAdminOrders(
          (payload.orders ?? []).map((order) => {
            const first = order.items[0];
            return {
              id: order.number,
              databaseId: order.id,
              number: order.number,
              customer: order.customerName,
              city: order.city,
              phone: order.phone,
              email: order.email,
              branch: order.branch,
              comment: order.comment,
              deliveryMethod: order.deliveryMethod,
              subtotal: order.subtotal,
              discount: order.discount,
              shipping: order.shipping,
              product: first?.productId ?? 0,
              quantity: order.items.reduce((sum, item) => sum + item.quantity, 0),
              status: order.status,
              day: 0,
              total: order.total,
              items: order.items,
              game: {
                id: first?.productId ?? 0,
                name: first?.name ?? "Кілька товарів",
                category: "",
                price: first?.price ?? order.total,
                color: "#d7ded1",
                ink: "#284f45",
              },
            };
          }),
        );
      })
      .catch(() => setAdminOrders([]));
  }, []);

  const adminProducts = products.map(toAdminProduct);
  const categories = databaseCategories.map((category) => category.name);
  const categoryRecords = databaseCategories;

  const orders: AdminOrder[] = adminOrders;

  const filteredOrders = orders.filter(
    (order) =>
      (status === "Усі статуси" || order.status === status) &&
      `${order.id} ${order.customer}`
        .toLocaleLowerCase("uk-UA")
        .includes(query.toLocaleLowerCase("uk-UA")),
  );
  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const dailyRevenue = Array.from({ length: 7 }, (_, day) =>
    orders
      .filter((order) => order.day === day)
      .reduce((sum, order) => sum + order.total, 0),
  );
  const maxDailyRevenue = Math.max(...dailyRevenue, 1);
  const currentOrder = orders.find((order) => order.id === selectedOrder);

  if (databaseStatus === "loading") {
    return (
      <DatabaseLoadingState label="Завантаження адмін-панелі…" />
    );
  }

  if (databaseStatus === "error") {
    return (
      <DatabaseErrorState
        title="Не вдалося завантажити адмін-панель"
        message={databaseError}
        onRetry={() => void refresh()}
      />
    );
  }

  function navigate(nextPage: AdminSection) {
    setPage(nextPage);
    setQuery("");
    setEditing(null);
    setSelectedOrder(null);
    setMessage("");
    setError("");
  }

  function startNewProduct() {
    setPage("products");
    const nextId = Math.max(0, ...products.map((product) => product.id)) + 1;
    setEditing({
      id: nextId,
      name: "",
      category: categories[0] ?? "",
      price: 500,
      color: "#d7ded1",
      ink: "#284f45",
    });
  }

  async function saveProduct(product: AdminProduct) {
    try {
      await storeDatabase.saveProduct(product);
      await refresh();
      setEditing(null);
      setError("");
      setMessage("Зміни збережені й уже відображаються у вітрині магазину.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Не вдалося зберегти товар.",
      );
    }
  }

  async function saveSettings(nextSettings: StoreSettings) {
    try {
      await storeDatabase.saveSettings(nextSettings);
      await refresh();
      setError("");
      setMessage("Налаштування збережені й уже відображаються у вітрині.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Не вдалося зберегти налаштування.",
      );
    }
  }

  async function deleteProduct(product: AdminProduct) {
    if (!window.confirm(`Видалити товар "${product.name}"?`)) {
      return;
    }
    try {
      await storeDatabase.deleteProduct(product.id);
      await refresh();
      setError("");
      setMessage("Товар видалено.");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Не вдалося видалити товар.",
      );
    }
  }

  async function saveCategory(category: Category, originalName?: string) {
    try {
      await storeDatabase.saveCategory(category, originalName);
      await refresh();
      setError("");
      setMessage("Категорію збережено.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Не вдалося зберегти категорію.",
      );
    }
  }

  async function deleteCategory(name: string) {
    if (!window.confirm(`Видалити категорію "${name}"?`)) {
      return;
    }
    try {
      await storeDatabase.deleteCategory(name);
      await refresh();
      setError("");
      setMessage("Категорію видалено.");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Не вдалося видалити категорію.",
      );
    }
  }

  async function changeOrderStatus(
    order: AdminOrder,
    status: AdminOrder["status"],
  ) {
    if (!order.databaseId) {
      return;
    }
    try {
      const response = await fetch(
        `/api/admin/orders/${order.databaseId}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );
      const payload = await response.json() as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "Не вдалося змінити статус.");
      }
      setAdminOrders((current) =>
        current.map((item) =>
          item.databaseId === order.databaseId
            ? { ...item, status }
            : item,
        ),
      );
      setError("");
      setMessage("Статус замовлення змінено.");
    } catch (statusError) {
      setError(
        statusError instanceof Error
          ? statusError.message
          : "Не вдалося змінити статус.",
      );
    }
  }

  async function logout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f5f6f0] font-sans text-[#303d30] lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <AdminSidebar
        page={page}
        newOrders={orders.filter((order) => order.status === "Нове").length}
        onNavigate={navigate}
        role={role}
      />
      <div className="min-w-0">
        <AdminHeader page={page} />
        <main className="mx-auto max-w-[1440px] p-5 md:p-8 xl:p-10">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-[.16em] text-[#768068]">
                NASTOLOCHKA ADMIN
              </p>
              <h1 className="font-serif text-3xl md:text-4xl">
                {page === "overview"
                  ? "Все починається з гарної гри."
                  : {
                      products: "Товари",
                      orders: "Замовлення",
                      categories: "Категорії",
                      settings: "Налаштування",
                      administrators: "Адміністратори",
                      overview: "Огляд магазину",
                    }[page]}
              </h1>
              <p className="mt-3 text-sm text-[#68745e]">
                {page === "overview"
                  ? "Ось як виглядають справи вашого магазину."
                  : "Демонстраційний інтерфейс керування магазином."}
              </p>
            </div>
            <button onClick={startNewProduct} className={primaryButton}>
              <Icon name="plus" />
              Додати товар
            </button>
          </div>

          <div className="mb-7 flex items-start gap-3 rounded-xl border border-[#e2dac9] bg-[#f8f1e5] px-4 py-3 text-sm leading-6 text-[#756044]">
            <span className="mt-1">
              <Icon name="sun" />
            </span>
            Замовлення й аналітика вигадані. Зміни товарів і налаштувань
            зберігаються в цьому браузері та відображаються у вітрині.
          </div>

          {message && (
            <div
              role="status"
              className="mb-5 flex items-center justify-between gap-3 rounded-lg bg-[#e1ead8] px-4 py-2 text-sm"
            >
              {message}
              <button
                aria-label="Закрити повідомлення"
                onClick={() => setMessage("")}
                className="min-h-11 w-11"
              >
                ×
              </button>
            </div>
          )}

          {error && (
            <div role="alert" className="mb-5 rounded-lg bg-[#f7e5ce] px-4 py-3 text-sm text-[#805719]">
              {error}
            </div>
          )}

          {page === "overview" && (
            <OverviewPanel
              products={adminProducts}
              orders={orders}
              categories={categories}
              revenue={revenue}
              daily={dailyRevenue}
              maxDaily={maxDailyRevenue}
            />
          )}

          {(page === "overview" || page === "orders") && (
            <OrdersPanel
              page={page}
              orders={filteredOrders}
              query={query}
              status={status}
              onSetQuery={setQuery}
              onSetStatus={setStatus}
              onNavigate={navigate}
              onSelectOrder={(id) => {
                setPage("orders");
                setSelectedOrder(id);
              }}
            />
          )}

          {page === "orders" && currentOrder && (
            <OrderDetails
              order={currentOrder}
              onClose={() => setSelectedOrder(null)}
              onStatusChange={(status) =>
                void changeOrderStatus(currentOrder, status)
              }
            />
          )}

          {page === "products" && (
            <ProductsPanel
              products={adminProducts}
              categories={categories}
              query={query}
              category={category}
              editing={editing}
              onSetQuery={setQuery}
              onSetCategory={setCategory}
              onSetEditing={setEditing}
              onSave={saveProduct}
              onDelete={deleteProduct}
            />
          )}

          {page === "categories" && (
            <CategoriesPanel
              products={adminProducts}
              categories={categoryRecords}
              onOpenCategory={(selectedCategory) => {
                navigate("products");
                setCategory(selectedCategory);
              }}
              onSave={saveCategory}
              onDelete={deleteCategory}
            />
          )}

          {page === "settings" && (
            <SettingsPanel
              settings={settings}
              onSubmit={saveSettings}
            />
          )}

          {page === "administrators" && role === "owner" && (
            <AdministratorsPanel
              onPasswordChanged={() => {
                router.push("/admin/login");
                router.refresh();
              }}
            />
          )}

          <footer className="mt-8 flex flex-wrap justify-between gap-3 border-t border-[#dfe4d5] pt-5 text-xs text-[#69755e]">
            <p>Nastolochka · Створено для часу разом</p>
            <div className="flex items-center gap-4">
              <p>Товари й налаштування · Збереження в PostgreSQL</p>
              <AdminLogoutButton onLogout={() => void logout()} />
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

function toAdminProduct(game: Game): AdminProduct {
  return {
    id: game.id,
    name: game.name,
    category: game.category,
    price: game.price,
    color: game.color,
    ink: game.ink,
    badge: game.badge,
  };
}
