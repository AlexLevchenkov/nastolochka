"use client";

import { useCallback, useEffect, useState } from "react";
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
import type {
  AdminIdentity,
  AdminOrder,
  AdminProduct,
  AdminSection,
} from "@admin/types";
import { calculateOrderMetrics } from "./data";
import { useStoreDatabase } from "@store/use-store-database";
import { storeDatabase } from "@database/client";
import type {
  CheckoutConfiguration,
  DeliveryOption,
  Promotion,
  StoreSettings,
} from "@store/types";
import { adminDefaults, newProductDefaults } from "@store/static-data";
import type { Category } from "@catalog/types";

type AdminOrderRecord = {
  id: number;
  number: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  deliveryMethod: "post" | "pickup";
  deliveryLabel: string;
  branch?: string;
  comment?: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: AdminOrder["status"];
  items: Array<{
    id: number;
    productId: number;
    name: string;
    price: number;
    quantity: number;
  }>;
  createdAt: string;
};

const primaryButton =
  "flex min-h-12 items-center gap-2 rounded-lg bg-[#354e3a] px-5 text-sm font-medium text-white hover:bg-[#263f2b] focus-visible:ring-2";

export function AdminPage({ adminUser }: { adminUser: AdminIdentity }) {
  const router = useRouter();
  const {
    categories: databaseCategories,
    settings,
    status: databaseStatus,
    error: databaseError,
    refresh,
  } = useStoreDatabase();
  const [adminProducts, setAdminProducts] = useState<AdminProduct[]>([]);
  const [adminProductsLoading, setAdminProductsLoading] = useState(true);
  const [adminProductsError, setAdminProductsError] = useState<string | null>(
    null,
  );
  const [page, setPage] = useState<AdminSection>("overview");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>(
    adminDefaults.allCategoriesLabel,
  );
  const [productPublicationFilter, setProductPublicationFilter] = useState<
    "all" | "published" | "unpublished"
  >("all");
  const [status, setStatus] = useState("Усі статуси");
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [adminOrders, setAdminOrders] = useState<AdminOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [checkoutConfiguration, setCheckoutConfiguration] =
    useState<CheckoutConfiguration | null>(null);
  const [checkoutConfigurationLoading, setCheckoutConfigurationLoading] =
    useState(false);

  const loadCheckoutConfiguration = useCallback(async () => {
    try {
      const configuration = await storeDatabase.getCheckoutConfiguration();
      setCheckoutConfiguration(configuration);
      return configuration;
    } finally {
      setCheckoutConfigurationLoading(false);
    }
  }, []);

  const loadAdminProducts = useCallback(async () => {
    const products = await storeDatabase.getAdminProducts();
    setAdminProducts(products);
    setAdminProductsError(null);
  }, []);

  useEffect(() => {
    let active = true;
    storeDatabase
      .getAdminProducts()
      .then((products) => {
        if (active) {
          setAdminProducts(products);
          setAdminProductsError(null);
        }
      })
      .catch((productError: unknown) => {
        if (active) {
          setAdminProductsError(
            productError instanceof Error
              ? productError.message
              : "Не вдалося завантажити товари.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setAdminProductsLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (page === "settings") {
      void loadCheckoutConfiguration()
        .then(() => setError(""))
        .catch((configurationError: unknown) => {
          setError(
            configurationError instanceof Error
              ? configurationError.message
              : "Не вдалося завантажити налаштування оформлення.",
          );
        });
    }
  }, [page, loadCheckoutConfiguration]);

  const loadAdminOrders = useCallback(async () => {
    const response = await fetch("/api/admin/orders");
    const payload = (await response.json()) as {
      orders?: AdminOrderRecord[];
      error?: string;
    };
    if (!response.ok) {
      throw new Error(payload.error ?? "Не вдалося завантажити замовлення.");
    }
    if (!Array.isArray(payload.orders)) {
      throw new Error("Сервер повернув некоректний список замовлень.");
    }
    return payload.orders.map((order) => ({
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
      deliveryLabel: order.deliveryLabel,
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.shipping,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
      items: order.items,
    }));
  }, []);

  useEffect(() => {
    let active = true;
    loadAdminOrders()
      .then((orders) => {
        if (active) {
          setAdminOrders(orders);
        }
      })
      .catch((orderError: unknown) => {
        if (active) {
          setOrdersError(
            orderError instanceof Error
              ? orderError.message
              : "Не вдалося завантажити замовлення.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setOrdersLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [loadAdminOrders]);

  const retryAdminOrders = useCallback(() => {
    setOrdersLoading(true);
    setOrdersError(null);
    loadAdminOrders()
      .then(setAdminOrders)
      .catch((orderError: unknown) => {
        setOrdersError(
          orderError instanceof Error
            ? orderError.message
            : "Не вдалося завантажити замовлення.",
        );
      })
      .finally(() => setOrdersLoading(false));
  }, [loadAdminOrders]);

  const retryAdminProducts = useCallback(() => {
    setAdminProductsLoading(true);
    setAdminProductsError(null);
    void loadAdminProducts()
      .catch((productError: unknown) => {
        setAdminProductsError(
          productError instanceof Error
            ? productError.message
            : "Не вдалося завантажити товари.",
        );
      })
      .finally(() => setAdminProductsLoading(false));
  }, [loadAdminProducts]);

  const categories = databaseCategories.map((item) => item.name);
  const categoryRecords = databaseCategories;

  const orders = adminOrders;
  const orderMetrics = calculateOrderMetrics(orders);

  const filteredOrders = orders.filter(
    (order) =>
      (status === "Усі статуси" || order.status === status) &&
      `${order.id} ${order.customer}`
        .toLocaleLowerCase("uk-UA")
        .includes(query.toLocaleLowerCase("uk-UA")),
  );
  const currentOrder = orders.find((order) => order.id === selectedOrder);

  if (
    databaseStatus === "loading" ||
    (adminProductsLoading &&
      (page === "overview" || page === "products" || page === "categories")) ||
    (ordersLoading && (page === "overview" || page === "orders"))
  ) {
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

  if (
    adminProductsError &&
    (page === "overview" || page === "products" || page === "categories")
  ) {
    return (
      <DatabaseErrorState
        title="Не вдалося завантажити товари"
        message={adminProductsError}
        onRetry={retryAdminProducts}
      />
    );
  }

  if (
    ordersError &&
    (page === "overview" || page === "orders")
  ) {
    return (
      <DatabaseErrorState
        title="Не вдалося завантажити замовлення"
        message={ordersError}
        onRetry={retryAdminOrders}
      />
    );
  }

  function navigate(nextPage: AdminSection) {
    if (nextPage === "settings") {
      setCheckoutConfigurationLoading(true);
    }
    setPage(nextPage);
    setQuery("");
    setEditing(null);
    setSelectedOrder(null);
    setMessage("");
    setError("");
  }

  function startNewProduct() {
    setPage("products");
    const nextId =
      Math.max(0, ...adminProducts.map((product) => product.id)) + 1;
    setEditing({
      id: nextId,
      name: "",
      categories: [],
      primaryCategory: null,
      isPublished: false,
      ...newProductDefaults,
    });
  }

  async function saveProduct(product: AdminProduct) {
    try {
      await storeDatabase.saveProduct(product);
      await Promise.all([loadAdminProducts(), refresh()]);
      setEditing(null);
      setError("");
      setMessage(
        product.isPublished
          ? "Зміни збережені. Товар опубліковано у вітрині."
          : "Зміни збережені. Товар вимкнено у вітрині.",
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Не вдалося зберегти товар.",
      );
    }
  }

  async function updateProductPublication(
    ids: number[],
    isPublished: boolean,
  ): Promise<boolean> {
    try {
      await storeDatabase.updateProductPublication(ids, isPublished);
      await Promise.all([loadAdminProducts(), refresh()]);
      setError("");
      setMessage(
        `${ids.length} товарів ${isPublished ? "опубліковано" : "знято з публікації"}.`,
      );
      return true;
    } catch (publicationError) {
      setError(
        publicationError instanceof Error
          ? publicationError.message
          : "Не вдалося змінити статус вибраних товарів.",
      );
      return false;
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

  async function saveDeliveryOption(option: DeliveryOption) {
    try {
      await storeDatabase.saveDeliveryOption(option);
      await loadCheckoutConfiguration();
      await refresh();
      setError("");
      setMessage("Спосіб доставки збережено.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Не вдалося зберегти спосіб доставки.",
      );
    }
  }

  async function savePromotion(
    promotion: Promotion,
    originalCode?: string,
  ) {
    try {
      await storeDatabase.savePromotion(promotion, originalCode);
      await loadCheckoutConfiguration();
      await refresh();
      setError("");
      setMessage("Промокод збережено.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Не вдалося зберегти промокод.",
      );
    }
  }

  async function deletePromotion(code: string) {
    if (!window.confirm(`Видалити промокод "${code}"?`)) {
      return;
    }
    try {
      await storeDatabase.deletePromotion(code);
      await loadCheckoutConfiguration();
      await refresh();
      setError("");
      setMessage("Промокод видалено.");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Не вдалося видалити промокод.",
      );
    }
  }

  async function deleteProduct(product: AdminProduct) {
    if (!window.confirm(`Видалити товар "${product.name}"?`)) {
      return;
    }
    try {
      await storeDatabase.deleteProduct(product.id);
      await Promise.all([loadAdminProducts(), refresh()]);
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
      await Promise.all([loadAdminProducts(), refresh()]);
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
      await Promise.all([loadAdminProducts(), refresh()]);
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
        role={adminUser.role}
      />
      <div className="min-w-0">
        <AdminHeader page={page} user={adminUser} />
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
                  : "Керуйте каталогом, замовленнями та налаштуваннями магазину."}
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
            Каталог, налаштування, доставка, промокоди та замовлення
            зберігаються в PostgreSQL. Оплата й інтеграція з перевізником
            не підключені.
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
              metrics={orderMetrics}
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
              publicationFilter={productPublicationFilter}
              editing={editing}
              onSetQuery={setQuery}
              onSetCategory={setCategory}
              onSetPublicationFilter={setProductPublicationFilter}
              onSetEditing={setEditing}
              onSave={saveProduct}
              onDelete={deleteProduct}
              onBulkPublicationChange={updateProductPublication}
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
              checkoutConfiguration={checkoutConfiguration}
              configurationLoading={checkoutConfigurationLoading}
              onSaveDeliveryOption={saveDeliveryOption}
              onSavePromotion={savePromotion}
              onDeletePromotion={deletePromotion}
            />
          )}

          {page === "administrators" && adminUser.role === "owner" && (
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
