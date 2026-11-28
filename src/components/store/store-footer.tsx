import { Icon } from "./icon";
import Link from "next/link";

const benefits = [
  ["truck", "Доставка по всій Україні", "До наступного ігрового вечора"],
  ["heart", "Ігри, які любимо самі", "Кожну обираємо з турботою"],
  ["sun", "Українською — цікавіше", "Граємо своєю мовою"],
] as const;

export function StoreFooter({
  storeName,
  slogan,
  contactEmail,
}: {
  storeName: string;
  slogan: string;
  contactEmail: string;
}) {
  return (
    <>
      <section className="mt-16 grid gap-5 border-y border-[#e2e3d9] py-7 md:grid-cols-3">
        {benefits.map(([icon, title, subtitle]) => (
          <div key={title} className="flex items-center justify-center gap-4">
            <Icon name={icon} />
            <div>
              <h3 className="text-sm font-semibold">{title}</h3>
              <p className="mt-1 text-xs text-[#6c7262]">{subtitle}</p>
            </div>
          </div>
        ))}
      </section>
      <footer className="bg-[#edf0e7] px-5 py-10 text-sm">
        <div className="mx-auto flex max-w-[1312px] flex-wrap justify-between gap-6">
          <div>
            <span className="font-serif text-2xl font-bold">
              {storeName}<span className="text-[#bc654c]">.</span>
            </span>
            <p className="mt-2 text-[#68715f]">{slogan}</p>
            <a
              href={`mailto:${contactEmail}`}
              className="mt-2 inline-block text-xs text-[#68715f] underline underline-offset-4"
            >
              {contactEmail}
            </a>
          </div>
          <div className="flex items-end gap-5">
            <Link
              href="/admin"
              className="text-xs text-[#68715f] underline underline-offset-4"
            >
              Адмінка · демо
            </Link>
            <p className="text-xs text-[#68715f]">
              © Nastolochka. Створено для часу разом.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
