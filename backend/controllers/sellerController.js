// controllers/sellerController.js

exports.loginSeller = async (req, res) => {
  // your existing login logic here
};

exports.getSellerDashboard = async (req, res) => {
  const { sellerId } = req.params;

  // In real app, fetch data from DB. Mock data below:
  const mockData = {
    name: 'Neha Store',
    totalProducts: 12,
    orders: 34,
    recentOrders: [
      { id: 'ORD123', status: 'Delivered' },
      { id: 'ORD124', status: 'Processing' },
      { id: 'ORD125', status: 'Cancelled' },
    ],
  };

  res.status(200).json(mockData);
};
