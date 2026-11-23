import { sql } from "drizzle-orm";

/**
 * An order part's article fields for reports (several, comma-joined, should an old order ever have more). An order's
 * article keeps its own name and fabric; its product and style are on the approved mockup article it came from
 * (`source_item_id`), so those fall back to it. Used inside a select from "request".
 */
const itemAgg = (expr: string) => sql<string>`(select coalesce(string_agg(distinct nullif(${sql.raw(expr)}, ''), ', '), '')
  from request_item i left join request_item src on src.id = i.source_item_id where i.request_id = "request"."id")`;

export const itemFieldSql = {
  product: itemAgg("i.article_name"),
  style: itemAgg("coalesce(nullif(i.neck_style, ''), src.neck_style)"),
  fabric: itemAgg("coalesce(nullif(i.fabric, ''), src.fabric)"),
};

/** The article's Category (Baseball, Basketball…). */
export const categoriesSql = sql<string>`(select coalesce(string_agg(distinct g.name, ', '), '') from request_item i
  left join request_item src on src.id = i.source_item_id
  join article a on a.id = coalesce(i.article_id, src.article_id) join category g on g.id = a.category_id where i.request_id = "request"."id")`;
