import api from "../utils/api";

export const fetchPendingOrders = async () => {
  const res = await api.get("/driver/pesanan/pending");
  return res.data;
};

export const fetchMyTasks = async () => {
  const res = await api.get("/driver/pesanan/tugassaya");
  return res.data;
};

export const confirmOrder = async (orderId) => {
  const res = await api.post(`/driver/pesanan/${orderId}/confirm`);
  return res.data;
};

export const acceptPickup = async (orderId) => {
  const res = await api.post(`/driver/pesanan/${orderId}/terima`);
  return res.data;
};

export const pickupOrder = async (orderId) => {
  const res = await api.post(`/driver/pesanan/${orderId}/picked-up`);
  return res.data;
};

export const submitWeightAndBill = async (orderId, data) => {
  const res = await api.post(`/driver/orders/${orderId}/billing`, data);
  return res.data;
};

export const completeDelivery = async (orderId) => {
  const res = await api.post(`/driver/pesanan/${orderId}/selesai-antar`);
  return res.data;
};

export const fetchMyHistory = async () => {
  const res = await api.get("/driver/pesanan/history");
  return res.data;
};

export default {
  fetchPendingOrders,
  fetchMyTasks,
};
