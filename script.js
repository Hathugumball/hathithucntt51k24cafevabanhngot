document.addEventListener('DOMContentLoaded', () => {
    let cart = [];

    const cartBtn = document.getElementById('cart-btn');
    const cartModal = document.getElementById('cart-modal');
    const closeBtn = document.querySelector('.close');
    const cartItems = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const totalPrice = document.getElementById('total-price');
    const clearCartBtn = document.getElementById('clear-cart');

    // ==================== 1. XỬ LÝ SỰ KIỆN NÚT BẤM MÓN ====================
    
    // Nút "Thêm vào giỏ"
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', () => {
            const name = btn.dataset.name;
            const price = parseInt(btn.dataset.price, 10);
            addToCart(name, price, 1);
            renderCart();
            alert(`✅ Đã thêm "${name}" vào giỏ hàng!`);
        });
    });

    // Nút "Mua ngay"
    document.querySelectorAll('.buy-now-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const name = btn.dataset.name;
            const price = parseInt(btn.dataset.price, 10);
            
            addToCart(name, price, 1);
            renderCart();
            fillOrderFormFromCart(`${name} (x1)`, 1);

            // Cuộn mượt xuống phần Form Đặt Hàng
            const orderSection = document.getElementById('dat-hang');
            if (orderSection) {
                orderSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // ==================== 2. HÀM QUẢN LÝ GIỎ HÀNG ====================
    
    function addToCart(name, price, quantity = 1) {
        const existingItem = cart.find(item => item.name === name);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({ name, price, quantity });
        }
        updateCartCount();
    }

    function updateCartCount() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCount) cartCount.textContent = totalItems;
    }

    function renderCart() {
        if (!cartItems || !totalPrice) return;
        cartItems.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItems.innerHTML = '<p style="text-align:center; color:#9b6b7a; padding:20px;">🛒 Giỏ hàng đang trống</p>';
            totalPrice.textContent = '0';
            return;
        }

        cart.forEach((item, index) => {
            total += item.price * item.quantity;
            cartItems.innerHTML += `
                <div class="cart-item">
                    <span>${escapeHtml(item.name)}</span>
                    <span>${item.price.toLocaleString('vi-VN')}đ x ${item.quantity}</span>
                    <strong>${(item.price * item.quantity).toLocaleString('vi-VN')}đ</strong>
                    <button type="button" class="remove-item" data-index="${index}" style="background:none; border:none; color:#c96b84; font-size:20px; font-weight:bold; cursor:pointer;">×</button>
                </div>
            `;
        });

        totalPrice.textContent = total.toLocaleString('vi-VN');
    }

    // Xóa từng món trong giỏ
    if (cartItems) {
        cartItems.addEventListener('click', (e) => {
            if (e.target.classList.contains('remove-item')) {
                const index = parseInt(e.target.dataset.index, 10);
                cart.splice(index, 1);
                updateCartCount();
                renderCart();
            }
        });
    }

    // ==================== 3. MODAL GIỎ HÀNG ====================
    
    if (cartBtn && cartModal) {
        cartBtn.addEventListener('click', () => {
            cartModal.style.display = 'block';
            renderCart();
        });
    }

    if (closeBtn && cartModal) {
        closeBtn.addEventListener('click', () => {
            cartModal.style.display = 'none';
        });
    }

    window.addEventListener('click', (e) => {
        if (cartModal && e.target === cartModal) {
            cartModal.style.display = 'none';
        }
    });

    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            if (cart.length === 0) return;
            if (confirm('Bạn có chắc muốn xóa toàn bộ giỏ hàng?')) {
                cart = [];
                updateCartCount();
                renderCart();
            }
        });
    }

    // Điền dữ liệu giỏ hàng vào Form Đặt Hàng
    function fillOrderFormFromCart(namesText, totalQty) {
        const tenMonInput = document.querySelector('.order-form input[placeholder*="Ví dụ: Cà phê sữa"]');
        const soLuongInput = document.querySelector('.order-form input[type="number"]');
        const ghiChuTextarea = document.querySelector('.order-form textarea');

        if (tenMonInput) tenMonInput.value = namesText;
        if (soLuongInput) soLuongInput.value = totalQty;
        if (ghiChuTextarea && !ghiChuTextarea.value.trim()) {
            ghiChuTextarea.value = `Đặt món: ${namesText}`;
        }
    }

    const proceedOrderBtn = document.querySelector('.modal-content .btn[href="#dat-hang"]');
    if (proceedOrderBtn) {
        proceedOrderBtn.addEventListener('click', () => {
            if (cartModal) cartModal.style.display = 'none';
            if (cart.length > 0) {
                const itemNames = cart.map(item => `${item.name} (x${item.quantity})`).join(', ');
                const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
                fillOrderFormFromCart(itemNames, totalQty);
            }
        });
    }

    // ==================== 4. KHUNG CHAT TRÔI ====================
    
    const chatToggle = document.getElementById('chat-toggle');
    const chatBox = document.getElementById('chat-box');
    const chatClose = document.getElementById('chat-close');
    const sendBtn = document.getElementById('send-btn');
    const userMessageInput = document.getElementById('user-message');
    const chatMessages = document.getElementById('chat-messages');

    if (chatToggle && chatBox) {
        chatToggle.addEventListener('click', () => {
            chatBox.style.display = chatBox.style.display === 'flex' ? 'none' : 'flex';
        });
    }

    if (chatClose && chatBox) {
        chatClose.addEventListener('click', () => {
            chatBox.style.display = 'none';
        });
    }

    function sendMessage() {
        if (!userMessageInput || !chatMessages) return;
        const message = userMessageInput.value.trim();
        if (message === '') return;

        chatMessages.innerHTML += `<div class="message user">${escapeHtml(message)}</div>`;
        userMessageInput.value = '';
        chatMessages.scrollTop = chatMessages.scrollHeight;

        setTimeout(() => {
            const reply = getAutoReply(message);
            chatMessages.innerHTML += `<div class="message admin">${reply}</div>`;
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 800);
    }

    if (sendBtn) sendBtn.addEventListener('click', sendMessage);
    if (userMessageInput) {
        userMessageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    }

    function getAutoReply(msg) {
        const text = msg.toLowerCase();
        if (text.includes('xin chào') || text.includes('chào') || text.includes('hello')) {
            return 'Chào bạn! 😊 Rất vui được hỗ trợ bạn tại Hà Thu Cafe. Bạn cần tư vấn món nào ạ?';
        }
        if (text.includes('giá') || text.includes('bao nhiêu')) {
            return 'Các món tại quán có giá từ 38.000đ - 48.000đ bạn nhé! 🍰☕';
        }
        if (text.includes('giờ') || text.includes('mở cửa')) {
            return 'Hà Thu Cafe mở cửa từ 7:00 đến 22:00 hàng ngày 🏪';
        }
        if (text.includes('địa chỉ') || text.includes('ở đâu')) {
            return 'Quán ở Bắc Ninh, Tỉnh Bắc Ninh bạn nhé! Xem thêm ở mục "Về chúng tôi" 🌸';
        }
        if (text.includes('cảm ơn') || text.includes('thanks')) {
            return 'Cảm ơn bạn nhiều nha! Chúc bạn một ngày thật ngọt ngào 💕☕';
        }
        return 'Cảm ơn tin nhắn của bạn! Nhân viên sẽ phản hồi sớm nhất, hoặc gọi hotline 09xxxxxxx để được hỗ trợ nhanh nhé! 🌸';
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ==================== 5. XÁC NHẬN ĐẶT HÀNG ====================
    
    const orderForm = document.querySelector('.order-form');
    if (orderForm) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('🎉 Đơn hàng của bạn đã được gửi thành công! Hà Thu Cafe sẽ liên hệ lại sớm nhất. Cảm ơn bạn! 🌸☕');
            orderForm.reset();
            cart = [];
            updateCartCount();
        });
    }
});