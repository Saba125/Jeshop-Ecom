import React from 'react'
import { useParams } from 'react-router-dom'

const OrderDetailsPage = () => {
    const params = useParams();
    const orderUid = params.uid
  return (
    <div>
      {orderUid}
    </div>
  )
}

export default OrderDetailsPage
