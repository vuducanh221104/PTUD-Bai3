const API_URL = 'https://api.escuelajs.co/api/v1/products';

let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let itemsPerPage = 10;
let currentSort = null;

document.addEventListener('DOMContentLoaded', function() {
    getAllProducts();
});

// Hàm get all products
async function getAllProducts() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error('Không thể tải dữ liệu từ API');
        }
        allProducts = await response.json();
        filteredProducts = [...allProducts];
        renderTable();
    } catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('product-body').innerHTML = 
            '<tr><td colspan="6" style="text-align: center; color: red;">Lỗi khi tải dữ liệu: ' + error.message + '</td></tr>';
    }
}

// Hàm tìm kiếm theo title
function handleSearch() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase().trim();
    
    if (searchTerm === '') {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(product => 
            product.title.toLowerCase().includes(searchTerm)
        );
    }
    
    currentPage = 1;
    applySorting();
    renderTable();
}

// Hàm sắp xếp theo giá
function sortByPrice(order) {
    currentSort = { type: 'price', order: order };
    applySorting();
    renderTable();
    updateSortButtons('price', order);
}

// Hàm sắp xếp theo tên
function sortByName(order) {
    currentSort = { type: 'name', order: order };
    applySorting();
    renderTable();
    updateSortButtons('name', order);
}

// Áp dụng sắp xếp
function applySorting() {
    if (!currentSort) return;
    
    filteredProducts.sort((a, b) => {
        if (currentSort.type === 'price') {
            return currentSort.order === 'asc' 
                ? a.price - b.price 
                : b.price - a.price;
        } else if (currentSort.type === 'name') {
            const nameA = a.title.toLowerCase();
            const nameB = b.title.toLowerCase();
            if (currentSort.order === 'asc') {
                return nameA.localeCompare(nameB);
            } else {
                return nameB.localeCompare(nameA);
            }
        }
    });
}

// Cập nhật trạng thái nút sắp xếp
function updateSortButtons(activeType, activeOrder) {
    const buttons = document.querySelectorAll('.sort-buttons .btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    if (activeType === 'price') {
        const btn = activeOrder === 'asc' 
            ? buttons[0] 
            : buttons[1];
        if (btn) btn.classList.add('active');
    } else if (activeType === 'name') {
        const btn = activeOrder === 'asc' 
            ? buttons[2] 
            : buttons[3];
        if (btn) btn.classList.add('active');
    }
}

// Xử lý thay đổi số items per page
function handleItemsPerPageChange() {
    itemsPerPage = parseInt(document.getElementById('items-per-page').value);
    currentPage = 1;
    renderTable();
}

// Thay đổi trang
function changePage(direction) {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    const newPage = currentPage + direction;
    
    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        renderTable();
    }
}

// Render bảng
function renderTable() {
    const tbody = document.getElementById('product-body');
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentProducts = filteredProducts.slice(startIndex, endIndex);
    
    if (currentProducts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Không có sản phẩm nào</td></tr>';
        updatePaginationInfo(0, 0, 0);
        updatePaginationButtons(1, 1);
        return;
    }
    
    tbody.innerHTML = currentProducts.map(product => {
        // Hiển thị tất cả hình ảnh
        const imagesHTML = product.images && product.images.length > 0
            ? product.images.map(img => 
                `<img src="${img}" alt="${product.title}" onerror="this.src='https://via.placeholder.com/80?text=No+Image'">`
            ).join('')
            : '<span>Không có hình ảnh</span>';
        
        return `
            <tr>
                <td>${product.id}</td>
                <td>
                    <div class="product-images">
                        ${imagesHTML}
                    </div>
                </td>
                <td class="product-title">${product.title}</td>
                <td class="product-price">$${product.price}</td>
                <td class="category-name">${product.category ? product.category.name : 'N/A'}</td>
                <td>${product.description ? (product.description.length > 100 ? product.description.substring(0, 100) + '...' : product.description) : 'N/A'}</td>
            </tr>
        `;
    }).join('');
    
    // Cập nhật thông tin phân trang
    const startItem = startIndex + 1;
    const endItem = Math.min(endIndex, filteredProducts.length);
    updatePaginationInfo(startItem, endItem, filteredProducts.length);
    updatePaginationButtons(currentPage, totalPages);
}

// Cập nhật thông tin phân trang
function updatePaginationInfo(start, end, total) {
    const info = document.getElementById('pagination-info');
    info.textContent = `Hiển thị ${start}-${end} trong tổng số ${total} sản phẩm`;
}

// Cập nhật nút phân trang
function updatePaginationButtons(current, total) {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    
    prevBtn.disabled = current === 1;
    nextBtn.disabled = current === total || total === 0;
}
