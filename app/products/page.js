import Link from 'next/link';
import prisma from '@/lib/prisma';
import { formatRupees } from '@/lib/money';
import styles from './products.module.css';

export const revalidate = 60;

export const metadata = {
  title: 'Dairy Products & Daily Essentials',
  description:
    'Browse the current DoodhWala catalog for milk subscriptions, ghee, paneer and drinking water.',
};

const groups = [
  { key: 'GHEE', title: 'Ghee', detail: 'A classic finish for dal, warm rotis, and traditional sweets.', mark: '✳' },
  { key: 'PANEER', title: 'Paneer', detail: 'A versatile choice for curries, tikka, wraps, and quick meals.', mark: '▦' },
];

function EmptyCatalog({ children }) {
  return <p className={styles.empty}>{children}</p>;
}

export default async function ProductsPage() {
  const [milk, dairyProducts, water] = await Promise.all([
    prisma.milkProduct.findMany({
      where: { active: true },
      orderBy: { pricePerLitre: 'asc' },
    }).catch(() => []),
    prisma.dairyProductOption.findMany({
      where: { active: true },
      orderBy: [{ category: 'asc' }, { price: 'asc' }],
    }).catch(() => []),
    prisma.waterOption.findMany({
      where: { active: true },
      orderBy: { price: 'asc' },
    }).catch(() => []),
  ]);

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <section className={styles.hero} aria-labelledby="catalog-title">
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}><i /> Punjab dairy · current catalog</span>
            <h1 id="catalog-title">Good things from the dairy, <em>for every day.</em></h1>
            <p>
              Explore the products and prices currently published by your dairy. Milk plans,
              ghee, paneer and drinking-water options are shown here when available.
            </p>
            <div className={styles.heroActions}>
              <Link href="#milk" className={styles.primaryLink}>Browse the catalog <span aria-hidden="true">↓</span></Link>
              <Link href="/how-it-works" className={styles.secondaryLink}>How ordering works <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
          <div className={styles.heroArt} aria-hidden="true">
            <span className={styles.sun} />
            <span className={`${styles.spot} ${styles.spotOne}`} />
            <span className={`${styles.spot} ${styles.spotTwo}`} />
            <span className={styles.hillBack} />
            <span className={styles.hillFront} />
            <div className={styles.bottle}>
              <span className={styles.cap} />
              <span className={styles.bottleBody}><b>DOODH<br />WALA</b></span>
            </div>
            <span className={styles.artNote}>From Punjab,<br />for your table</span>
          </div>
          <div className={styles.heroFoot}>
            <span>Prices are managed by the dairy</span><span>•</span><span>Availability can change</span>
          </div>
        </section>

        <nav className={styles.categoryNav} aria-label="Product categories">
          <a href="#milk"><span>01</span> Milk plans</a>
          <a href="#ghee-paneer"><span>02</span> Ghee & paneer</a>
          <a href="#water"><span>03</span> Drinking water</a>
        </nav>

        <section className={styles.catalogSection} id="milk" aria-labelledby="milk-title">
          <div className={styles.sectionHeading}>
            <div><span className={styles.sectionKicker}>01 · Daily subscriptions</span><h2 id="milk-title">Milk for your morning</h2></div>
            <p>Choose a listed variety and set the quantity that suits your household.</p>
          </div>
          {milk.length ? (
            <div className={styles.milkGrid}>
              {milk.map((product, index) => (
                <article className={styles.milkCard} key={product.id}>
                  <div className={styles.cardTopline}><span className={styles.productMark}>M</span><span>Milk subscription</span></div>
                  <h3>{product.name}</h3>
                  <p className={styles.productDesc}>Current dairy-listed rate</p>
                  <div className={styles.priceLine}><strong>{formatRupees(product.pricePerLitre)}</strong><span>/ litre</span></div>
                  <Link href="/plans" className={index === 0 ? styles.cardLink : styles.cardLinkAlt}>
                    View milk plans <span aria-hidden="true">↗</span>
                  </Link>
                </article>
              ))}
            </div>
          ) : <EmptyCatalog>Milk varieties will appear here when the dairy publishes its active catalog.</EmptyCatalog>}
        </section>

        <section className={styles.catalogSection} id="ghee-paneer" aria-labelledby="dairy-title">
          <div className={styles.sectionHeading}>
            <div><span className={styles.sectionKicker}>02 · Separate product orders</span><h2 id="dairy-title">Ghee & paneer</h2></div>
            <p>Order individual packs using the sizes and prices currently managed by the dairy.</p>
          </div>
          <div className={styles.productGrid}>
            {groups.map((group) => {
              const options = dairyProducts.filter((option) => option.category === group.key);
              return (
                <article className={styles.categoryCard} key={group.key}>
                  <div className={styles.categoryHead}>
                    <span className={styles.categoryIcon} aria-hidden="true">{group.mark}</span>
                    <div><h3>{group.title}</h3><p>{group.detail}</p></div>
                  </div>
                  {options.length ? (
                    <ul className={styles.optionList}>
                      {options.map((option) => (
                        <li key={option.id}><span>{option.packLabel}</span><strong>{formatRupees(option.price)}</strong></li>
                      ))}
                    </ul>
                  ) : <EmptyCatalog>Pack sizes and prices will show here when published.</EmptyCatalog>}
                  <Link className={styles.textLink} href="/dashboard/dairy-products">Order ghee or paneer <span aria-hidden="true">↗</span></Link>
                </article>
              );
            })}
          </div>
        </section>

        <section className={styles.waterSection} id="water" aria-labelledby="water-title">
          <div className={styles.waterIcon} aria-hidden="true">◒</div>
          <div className={styles.waterCopy}>
            <span className={styles.sectionKicker}>03 · Household add-on</span>
            <h2 id="water-title">Drinking water</h2>
            <p>Check the container sizes and rates currently available for delivery.</p>
          </div>
          {water.length ? (
            <ul className={styles.waterList}>
              {water.map((option) => <li key={option.id}><span>{option.sizeLabel}</span><strong>{formatRupees(option.price)}</strong></li>)}
            </ul>
          ) : <EmptyCatalog>Sizes and prices will appear here when the dairy publishes them.</EmptyCatalog>}
          <Link href="/dashboard/water" className={styles.waterLink}>Book water delivery <span aria-hidden="true">↗</span></Link>
        </section>

        <section className={styles.orderNote}>
          <span className={styles.orderNoteMark} aria-hidden="true">✳</span>
          <div><h2>Clear choices, from the dairy catalog.</h2><p>Sign in to place orders. New pack sizes and prices appear after the dairy publishes them.</p></div>
          <Link href="/register" className={styles.orderNoteLink}>Create an account <span aria-hidden="true">↗</span></Link>
        </section>
      </div>
    </div>
  );
}
