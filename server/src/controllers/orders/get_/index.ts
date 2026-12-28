import { Request, Response } from "express";
import { getDbTools } from "../../../db/db_tools";

const getOrders = async(req:Request, res:Response) => {
    const db = await getDbTools();
    const user = req.user;
    const orders = await db.select(`
      SELECT
      o.uid as order_uid,
      o.customerUid as order_customer_uid,
      o.customerName as order_customer_name,
      o.customerPhone as order_customer_phone,
      o.customerEmail as order_customer_email,
      o.status as order_status,
      o.subtotal as order_subtotal,
      o.shippingCost as order_shipping_cost,
      o.total as order_total,
      o.shipping_address as order_shipping_address,
      JSON_ARRAYAGG(
        JSON_OBJECT(
        'uid', p.uid,
        'name', p.name,
        'description', p.description,
        'image', p.image,
        'stock', p.stock,
        'brand_uid', p.brand_uid,
        'category_uid', p.category_uid,
        'weight', p.weight,
        'unit_uid', p.unit_uid,
        'price', p.price
        )
      )
      LEFT JOIN order_items oi ON oi.orderUid = o.uid
      LEFT JOIN products p on p.uid = oi.productUid   
    `)
    console.log(orders)
}
export default getOrders;