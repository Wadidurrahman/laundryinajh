function OrderDetailModal({ isOpen, onClose, order, onUpdateStatus }) {
    try {
        const [newStatus, setNewStatus] = React.useState(order?.status || '');

        const statusOptions = [
            { value: 'confirmed', label: 'Dikonfirmasi' },
            { value: 'picked_up', label: 'Dijemput' },
            { value: 'washing', label: 'Dicuci' },
            { value: 'drying', label: 'Dikeringkan' },
            { value: 'ironing', label: 'Disetrika' },
            { value: 'ready', label: 'Siap Diambil' },
            { value: 'delivered', label: 'Selesai' }
        ];

        const handleUpdateStatus = () => {
            if (confirm(`Ubah status pesanan menjadi ${statusOptions.find(s => s.value === newStatus)?.label}?`)) {
                onUpdateStatus(order.id, newStatus);
                onClose();
            }
        };

        if (!isOpen || !order) return null;

        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg max-w-2xl w-full mx-4 p-6 max-h-96 overflow-y-auto">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-gray-900">Detail Pesanan #{order.id}</h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                            <i className="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <h3 className="font-semibold text-gray-900">Pelanggan</h3>
                                <p className="text-gray-600">{order.customerName}</p>
                                <p className="text-sm text-gray-500">{order.phone}</p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900">Jadwal Pickup</h3>
                                <p className="text-gray-600">{order.pickupDate}</p>
                                <p className="text-sm text-gray-500">{order.pickupTime}</p>
                            </div>
                        </div>
                        
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-2">Alamat Pickup</h3>
                            <p className="text-gray-600">{order.address}</p>
                            {order.notes && <p className="text-sm text-gray-500 mt-1">Catatan: {order.notes}</p>}
                        </div>
                        
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-2">Item Pesanan</h3>
                            <div className="space-y-2">
                                {order.items?.map((item, index) => (
                                    <div key={index} className="flex justify-between p-2 bg-gray-50 rounded">
                                        <span>{item.service} - {item.quantity} kg</span>
                                        <span className="font-medium">Rp {(item.price * item.quantity).toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        
                        <div className="border-t pt-4">
                            <div className="flex justify-between items-center mb-4">
                                <span className="font-semibold">Total Estimasi:</span>
                                <span className="text-lg font-bold text-blue-600">Rp {order.total?.toLocaleString()}</span>
                            </div>
                            
                            <div className="flex items-center space-x-3">
                                <label className="font-medium text-gray-700">Update Status:</label>
                                <select
                                    value={newStatus}
                                    onChange={(e) => setNewStatus(e.target.value)}
                                    className="px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
                                >
                                    {statusOptions.map(option => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    onClick={handleUpdateStatus}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                >
                                    Update
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    } catch (error) {
        console.error('OrderDetailModal error:', error);
    }
}