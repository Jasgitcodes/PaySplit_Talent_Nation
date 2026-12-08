/** GET /categories (verified against the live API): fixed list, same UUIDs in every environment. */
export interface Category {
  id: string;
  name: string;
  slug: string;
}

/** GET /banks */
export interface Bank {
  code: string;
  name: string;
}
