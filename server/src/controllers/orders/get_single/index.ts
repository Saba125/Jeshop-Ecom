import { Request, Response } from "express";
import { getDbTools } from "../../../db/db_tools";
import helpers from "../../../lib/helpers";

const getSingleOrder = async(req:Request, res:Response) => {
    const db = await getDbTools();
    const user = req.user;
    const orderUid = req.params.orderUid
   const orders = await db.select(`
  SELECT
    o.uid              AS order_uid,
    o.customerUid      AS order_customer_uid,
    o.customerName     AS order_customer_name,
    o.customerPhone    AS order_customer_phone,
    o.customerEmail    AS order_customer_email,
    o.status           AS order_status,
    o.subtotal         AS order_subtotal,
    o.shippingCost     AS order_shipping_cost,
    o.total            AS order_total,
    o.shippingAddress AS order_shipping_address,

    (
      SELECT COALESCE(
        JSON_ARRAYAGG(
          JSON_OBJECT(
            'uid',          p.uid,
            'name',         p.name,
            'description',  p.description,
            'image',        p.image,
            'stock',        p.stock,
            'brand_uid',    p.brand_uid,
            'category_uid', p.category_uid,
            'weight',       p.weight,
            'unit_uid',     p.unit_uid,
            'current_price', p.price,
            'quantity',     oi.quantity,              -- assumed column names in order_items
            'price',        oi.price                  -- price the customer actually paid
          )
        ),
        JSON_ARRAY()
      )
      FROM order_items oi
      JOIN products p ON p.uid = oi.productUid
      WHERE oi.orderUid = o.uid
    ) AS items

  FROM orders o
  WHERE o.uid = :orderUid AND o.customerUid = :customerUid
  ORDER BY o.uid DESC
`,{
    customerUid: user?.uid,
    orderUid: orderUid
});
if (!orders.list?.length) {
  return helpers.sendError(res, "ორდერი ვერ მოიძებნა!");
}

return helpers.sendSuccess(res, orders.list[0]);
};
export default getSingleOrder;
