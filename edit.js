document.addEventListener('DOMContentLoaded', function() {
    // 加载books.js数据
    loadBooksData();
    
    // 绑定添加链接按钮事件
    document.getElementById('add-link-btn').addEventListener('click', addLinkField);
    
    // 绑定表单提交事件
    document.getElementById('add-book-form').addEventListener('submit', handleFormSubmit);
    
    // 初始化删除链接按钮事件
    updateRemoveLinkButtons();
});

// 加载books.js数据
function loadBooksData() {
    // 使用window.books变量，确保能够正确加载数据
    if (typeof window.books !== 'undefined' && Array.isArray(window.books)) {
        loadExistingData();
    } else {
        console.error('books.js中未定义books变量');
        document.getElementById('data-message').innerHTML = '<div class="message error">无法加载教材数据</div>';
    }
}

// 加载并显示现有数据
function loadExistingData() {
    const dataBody = document.getElementById('data-body');
    const dataMessage = document.getElementById('data-message');
    
    if (!Array.isArray(window.books)) {
        dataMessage.innerHTML = '<div class="message error">无法加载教材数据</div>';
        return;
    }
    
    dataBody.innerHTML = '';
    
    if (window.books.length === 0) {
        dataMessage.innerHTML = '<div class="message info">暂无教材数据</div>';
        return;
    }
    
    dataMessage.innerHTML = '<div class="message success">共加载 ' + window.books.length + ' 条教材数据</div>';
    
    window.books.forEach(function(book) {
        const row = document.createElement('tr');
        row.innerHTML = '<td>' + book.id + '</td><td>' + book.school + '</td><td>' + book.grade + '</td><td>' + book.subject + '</td><td>' + book.title + '</td><td>' + book.publisher + '</td><td>' + (book.links ? book.links.length : 0) + '</td><td><button type="button" class="edit-btn" data-id="' + book.id + '">编辑</button> <button type="button" class="delete-btn" data-id="' + book.id + '">删除</button></td>';
        dataBody.appendChild(row);
    });
    
    // 绑定编辑按钮事件
    document.querySelectorAll('.edit-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            const bookId = parseInt(this.getAttribute('data-id'));
            editBook(bookId);
        });
    });
    
    // 绑定删除按钮事件
    document.querySelectorAll('.delete-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            const bookId = parseInt(this.getAttribute('data-id'));
            deleteBook(bookId);
        });
    });
}

// 编辑现有教材
function editBook(bookId) {
    const book = window.books.find(function(b) {
        return b.id === bookId;
    });
    if (!book) {
        alert('未找到该教材');
        return;
    }
    
    // 填充表单字段
    document.getElementById('school').value = book.school;
    document.getElementById('grade').value = book.grade;
    document.getElementById('subject').value = book.subject;
    document.getElementById('title').value = book.title;
    document.getElementById('publisher').value = book.publisher;
    document.getElementById('cover').value = book.cover || '';
    
    // 填充链接字段
    const linksContainer = document.getElementById('links-container');
    linksContainer.innerHTML = '';
    
    if (book.links && book.links.length > 0) {
        book.links.forEach(function(link) {
            const linkItem = document.createElement('div');
            linkItem.className = 'link-item';
            linkItem.innerHTML = '<select class="link-name"><option value="百度网盘"' + (link.name === '百度网盘' ? ' selected' : '') + '>百度网盘</option><option value="夸克网盘"' + (link.name === '夸克网盘' ? ' selected' : '') + '>夸克网盘</option><option value="阿里云盘"' + (link.name === '阿里云盘' ? ' selected' : '') + '>阿里云盘</option><option value="其他"' + (link.name === '其他' ? ' selected' : '') + '>其他</option></select><input type="url" class="link-url" value="' + link.url + '" required><select class="link-type"><option value="baidu"' + (link.type === 'baidu' ? ' selected' : '') + '>baidu</option><option value="quark"' + (link.type === 'quark' ? ' selected' : '') + '>quark</option><option value="ali"' + (link.type === 'ali' ? ' selected' : '') + '>ali</option><option value="other"' + (link.type === 'other' ? ' selected' : '') + '>other</option></select><button type="button" class="remove-link-btn">删除</button>';
            linksContainer.appendChild(linkItem);
        });
    } else {
        // 添加一个默认链接字段
        const linkItem = document.createElement('div');
        linkItem.className = 'link-item';
        linkItem.innerHTML = '<select class="link-name"><option value="百度网盘">百度网盘</option><option value="夸克网盘">夸克网盘</option><option value="阿里云盘">阿里云盘</option><option value="其他">其他</option></select><input type="url" class="link-url" placeholder="输入下载链接" required><select class="link-type"><option value="baidu">baidu</option><option value="quark">quark</option><option value="ali">ali</option><option value="other">other</option></select><button type="button" class="remove-link-btn">删除</button>';
        linksContainer.appendChild(linkItem);
    }
    
    // 更新删除按钮事件
    updateRemoveLinkButtons();
    
    // 添加隐藏字段存储正在编辑的教材ID
    let editIdField = document.getElementById('edit-id');
    if (!editIdField) {
        editIdField = document.createElement('input');
        editIdField.type = 'hidden';
        editIdField.id = 'edit-id';
        document.getElementById('add-book-form').appendChild(editIdField);
    }
    editIdField.value = bookId;
    
    // 更改保存按钮文本
    document.getElementById('save-btn').textContent = '保存修改';
    
    // 滚动到表单顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 删除教材
function deleteBook(bookId) {
    if (confirm('确定要删除这本教材吗？此操作不可撤销。')) {
        const bookIndex = window.books.findIndex(function(b) {
            return b.id === bookId;
        });
        
        if (bookIndex === -1) {
            alert('未找到该教材');
            return;
        }
        
        // 从数组中删除教材
        window.books.splice(bookIndex, 1);
        
        // 保存数据
        saveData();
        
        // 重新加载数据
        loadExistingData();
        
        alert('教材删除成功！');
    }
}

// 添加链接字段
function addLinkField() {
    const linksContainer = document.getElementById('links-container');
    const linkItem = document.createElement('div');
    linkItem.className = 'link-item';
    linkItem.innerHTML = `
        <select class="link-name">
            <option value="百度网盘">百度网盘</option>
            <option value="夸克网盘">夸克网盘</option>
            <option value="阿里云盘">阿里云盘</option>
            <option value="其他">其他</option>
        </select>
        <input type="url" class="link-url" placeholder="输入下载链接" required>
        <select class="link-type">
            <option value="baidu">baidu</option>
            <option value="quark">quark</option>
            <option value="ali">ali</option>
            <option value="other">other</option>
        </select>
        <button type="button" class="remove-link-btn">删除</button>
    `;
    linksContainer.appendChild(linkItem);
    
    // 更新删除按钮事件
    updateRemoveLinkButtons();
}

// 更新删除链接按钮事件
function updateRemoveLinkButtons() {
    const removeButtons = document.querySelectorAll('.remove-link-btn');
    removeButtons.forEach(function(button) {
        button.addEventListener('click', function() {
            const linkItem = this.closest('.link-item');
            if (linkItem) {
                linkItem.remove();
            }
        });
    });
}

// 处理表单提交
function handleFormSubmit(e) {
    e.preventDefault();
    
    // 获取表单数据
    const school = document.getElementById('school').value;
    const grade = document.getElementById('grade').value;
    const subject = document.getElementById('subject').value;
    const title = document.getElementById('title').value;
    const publisher = document.getElementById('publisher').value;
    const cover = document.getElementById('cover').value;
    
    // 获取链接数据
    const linkItems = document.querySelectorAll('.link-item');
    const links = [];
    
    linkItems.forEach(function(item) {
        const linkName = item.querySelector('.link-name').value;
        const linkUrl = item.querySelector('.link-url').value;
        const linkType = item.querySelector('.link-type').value;
        
        if (linkUrl) {
            links.push({
                name: linkName,
                type: linkType,
                url: linkUrl
            });
        }
    });
    
    // 验证数据
    if (!school || !grade || !subject || !title || !publisher) {
        alert('请填写所有必填字段');
        return;
    }
    
    if (links.length === 0) {
        alert('请至少添加一个下载链接');
        return;
    }
    
    // 检查是否是编辑模式
    const editIdField = document.getElementById('edit-id');
    const isEditMode = editIdField && editIdField.value;
    
    if (isEditMode) {
        // 编辑现有教材
        const bookId = parseInt(editIdField.value);
        const bookIndex = window.books.findIndex(function(b) {
            return b.id === bookId;
        });
        
        if (bookIndex === -1) {
            alert('未找到该教材');
            return;
        }
        
        // 更新教材数据
        window.books[bookIndex] = {
            id: bookId,
            school: school,
            title: title,
            grade: grade,
            subject: subject,
            publisher: publisher,
            cover: cover || '',
            links: links
        };
        
        // 保存数据
        saveData();
        
        // 重新加载数据
        loadExistingData();
        
        // 重置表单
        resetForm();
        
        alert('教材修改成功！');
    } else {
        // 添加新教材
        // 生成新ID
        let newId = 1;
        if (window.books.length > 0) {
            let maxId = 0;
            for (let i = 0; i < window.books.length; i++) {
                if (window.books[i].id > maxId) {
                    maxId = window.books[i].id;
                }
            }
            newId = maxId + 1;
        }
        
        // 创建新教材对象
        const newBook = {
            id: newId,
            school: school,
            title: title,
            grade: grade,
            subject: subject,
            publisher: publisher,
            cover: cover || '',
            links: links
        };
        
        // 添加到现有数据
        window.books.push(newBook);
        
        // 保存数据
        saveData();
        
        // 重新加载数据
        loadExistingData();
        
        // 重置表单
        resetForm();
        
        alert('教材添加成功！');
    }
}

// 重置表单
function resetForm() {
    document.getElementById('add-book-form').reset();
    
    // 重置链接字段
    const linksContainer = document.getElementById('links-container');
    linksContainer.innerHTML = '<div class="link-item"><select class="link-name"><option value="百度网盘">百度网盘</option><option value="夸克网盘">夸克网盘</option><option value="阿里云盘">阿里云盘</option><option value="其他">其他</option></select><input type="url" class="link-url" placeholder="输入下载链接" required><select class="link-type"><option value="baidu">baidu</option><option value="quark">quark</option><option value="ali">ali</option><option value="other">other</option></select><button type="button" class="remove-link-btn">删除</button></div>';
    
    // 更新删除链接按钮事件
    updateRemoveLinkButtons();
    
    // 移除编辑ID字段
    const editIdField = document.getElementById('edit-id');
    if (editIdField) {
        editIdField.value = '';
    }
    
    // 更改保存按钮文本
    document.getElementById('save-btn').textContent = '保存教材';
}

// 保存数据到books.js
function saveData() {
    // 构建完整的books.js文件内容，保持所有结构不变
    const fileContent = `// ==========================================
// 1. 数据区
// ==========================================

// --- ⚠️ 真实使用时，请删除下面这段生成数据的代码，使用你真实的 books 数组 ---
// const books = [];
// const demoSubjects = ['语文', '数学', '英语', '物理', '化学', '生物'];
// const demoGrades = ['七年级', '八年级', '九年级', '高一', '高二'];

// // 自动生成 50 本书用于测试分页效果
// for(let i=1; i<=50; i++) {
//     const sub = demoSubjects[Math.floor(Math.random() * demoSubjects.length)];
//     const gra = demoGrades[Math.floor(Math.random() * demoGrades.length)];
//     books.push({
//         id: i,
//         title: "1",
//         school: gra.includes('高') ? '高中' : '初中',
//         grade: gra,
//         subject: sub,
//         publisher: '人民教育出版社',
//         // 这里没有图片，会显示默认封面，测试比例是否为A4
//         cover: "", 
//         links: [
//             { name: "百度下载", type: "baidu", url: "#" },
//             { name: "夸克网盘", type: "quark", url: "#" }
//         ]
//     });
// }
// --- ⚠️ 结束生成数据 ---
const books = ${JSON.stringify(window.books, null, 4)};

// ==========================================
// 2. 状态管理
// ==========================================
const currentState = {
    school: '全部',
    grade: '全部',
    subject: '全部',
    currentPage: 1,      // 当前页码
    itemsPerPage: 10     // ⚡ 每页显示数量 (这里设为10本，超过就会自动分页)
};

function init() {
    renderSchoolFilters();
    renderGradeFilters();
    renderSubjectFilters();
    renderBooks();
}

// --- 核心筛选逻辑 ---
function getFilteredBooks(ignoreType) {
    ignoreType = ignoreType || null;
    return books.filter(function(book) {
        const matchSchool = currentState.school === '全部' || book.school === currentState.school;
        const matchGrade = ignoreType === 'grade' || currentState.grade === '全部' || book.grade === currentState.grade;
        const matchSubject = ignoreType === 'subject' || currentState.subject === '全部' || book.subject === currentState.subject;
        
        if (ignoreType === 'grade') return matchSchool;
        if (ignoreType === 'subject') return matchSchool && matchGrade;
        
        return matchSchool && matchGrade && matchSubject;
    });
}

// --- 渲染过滤器按钮 ---
function createFilterBtn(text, type, isActive) {
    const btn = document.createElement('button');
    btn.className = 'filter-btn' + (isActive ? ' active' : '');
    btn.innerText = text;
    btn.onclick = function() {
        handleFilterClick(type, text);
    };
    return btn;
}

function renderSchoolFilters() {
    const container = document.getElementById('school-filters');
    if (!container) return;
    container.innerHTML = '';
    const schools = ['全部'];
    const schoolSet = new Set();
    books.forEach(function(b) {
        schoolSet.add(b.school);
    });
    schoolSet.forEach(function(school) {
        schools.push(school);
    });
    schools.forEach(function(school) {
        container.appendChild(createFilterBtn(school, 'school', currentState.school === school));
    });
}

function renderGradeFilters() {
    const container = document.getElementById('grade-filters');
    if (!container) return;
    container.innerHTML = '';
    const availableBooks = getFilteredBooks('grade');
    const grades = ['全部'];
    const gradeSet = new Set();
    availableBooks.forEach(function(b) {
        gradeSet.add(b.grade);
    });
    gradeSet.forEach(function(grade) {
        grades.push(grade);
    });
    grades.forEach(function(grade) {
        container.appendChild(createFilterBtn(grade, 'grade', currentState.grade === grade));
    });
}

function renderSubjectFilters() {
    const container = document.getElementById('subject-filters');
    if (!container) return;
    container.innerHTML = '';
    const availableBooks = getFilteredBooks('subject');
    const subjects = ['全部'];
    const subjectSet = new Set();
    availableBooks.forEach(function(b) {
        subjectSet.add(b.subject);
    });
    subjectSet.forEach(function(subject) {
        subjects.push(subject);
    });
    subjects.forEach(function(subject) {
        container.appendChild(createFilterBtn(subject, 'subject', currentState.subject === subject));
    });
}

function handleFilterClick(type, value) {
    currentState.currentPage = 1; // 筛选条件改变时，重置回第一页
    
    if (type === 'school') {
        currentState.school = value;
        currentState.grade = '全部';
        currentState.subject = '全部';
        renderSchoolFilters();
        renderGradeFilters();
        renderSubjectFilters();
    } else if (type === 'grade') {
        currentState.grade = value;
        currentState.subject = '全部';
        renderGradeFilters();
        renderSubjectFilters();
    } else if (type === 'subject') {
        currentState.subject = value;
        renderSubjectFilters();
    }
    
    renderBooks();
}

function changePage(page) {
    currentState.currentPage = page;
    renderBooks();
    // 换页后自动回到顶部，体验更好
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- 渲染书籍列表 (含分页逻辑) ---
function renderBooks() {
    const container = document.getElementById('book-list');
    const pagWrapper = document.getElementById('pagination-container');
    
    if (!container || !pagWrapper) return;
    
    container.innerHTML = '';

    // 1. 获取所有符合条件的书籍
    const allFilteredBooks = getFilteredBooks();

    if (allFilteredBooks.length === 0) {
        container.innerHTML = '<div class="empty-state">没有找到相关书籍</div>';
        pagWrapper.style.display = 'none';
        return;
    }

    // 2. 计算分页
    const totalPages = Math.ceil(allFilteredBooks.length / currentState.itemsPerPage);
    
    // 如果当前页码超过了总页数，归位到第一页
    if (currentState.currentPage > totalPages) currentState.currentPage = 1;

    // 3. 截取当前页数据 (例如第1页截取 0-10，第2页截取 10-20)
    const startIdx = (currentState.currentPage - 1) * currentState.itemsPerPage;
    const endIdx = startIdx + currentState.itemsPerPage;
    const currentBooks = allFilteredBooks.slice(startIdx, endIdx);

    // 4. 渲染当前页书籍
    currentBooks.forEach(function(book) {
        const bookElement = document.createElement('div');
        bookElement.className = 'book-card';
        
        // 封面图
        const cover = document.createElement('div');
        cover.className = 'book-cover';
        
        if (book.cover) {
            const img = document.createElement('img');
            img.src = book.cover;
            img.alt = book.title;
            cover.appendChild(img);
        } else {
            cover.innerHTML = '<div class="no-img">暂无封面</div>';
        }
        bookElement.appendChild(cover);

        // 信息区
        const info = document.createElement('div');
        info.className = 'book-info';
        
        const title = document.createElement('div');
        title.className = 'book-title';
        title.textContent = book.title;
        info.appendChild(title);

        const meta = document.createElement('div');
        meta.className = 'book-meta';
        meta.textContent = book.school + ' | ' + book.grade + ' | ' + book.subject;
        info.appendChild(meta);

        const publisher = document.createElement('div');
        publisher.className = 'book-publisher';
        publisher.textContent = book.publisher;
        info.appendChild(publisher);

        // 下载链接
        if (book.links && book.links.length > 0) {
            const dlLinks = document.createElement('div');
            dlLinks.className = 'download-links';
            
            book.links.forEach(function(link) {
                const dlBtn = document.createElement('a');
                dlBtn.href = link.url;
                dlBtn.className = 'dl-btn dl-' + link.type;
                dlBtn.textContent = link.name;
                dlBtn.target = '_blank';
                dlLinks.appendChild(dlBtn);
            });
            
            info.appendChild(dlLinks);
        }
        
        bookElement.appendChild(info);
        container.appendChild(bookElement);
    });

    // 5. 渲染分页控件
    renderPagination(totalPages);
    pagWrapper.style.display = 'block';
}

// --- 渲染分页控件 ---
function renderPagination(totalPages) {
    const container = document.getElementById('pagination');
    if (!container) return;
    
    container.innerHTML = '';

    // 上一页
    const prevBtn = document.createElement('button');
    prevBtn.className = 'page-btn';
    prevBtn.textContent = '上一页';
    prevBtn.disabled = currentState.currentPage === 1;
    prevBtn.onclick = function() {
        changePage(currentState.currentPage - 1);
    };
    container.appendChild(prevBtn);

    // 页码按钮 (只显示当前页附近的页码)
    const maxVisiblePages = 5; // 最多显示5个页码按钮
    const startPage = Math.max(1, currentState.currentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    // 调整起始页，确保末尾页不超过总页数
    const adjustedStartPage = Math.max(1, endPage - maxVisiblePages + 1);

    for (let i = adjustedStartPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = 'page-btn' + (i === currentState.currentPage ? ' active' : '');
        pageBtn.textContent = i;
        pageBtn.onclick = function() {
            changePage(i);
        };
        container.appendChild(pageBtn);
    }

    // 下一页
    const nextBtn = document.createElement('button');
    nextBtn.className = 'page-btn';
    nextBtn.textContent = '下一页';
    nextBtn.disabled = currentState.currentPage === totalPages;
    nextBtn.onclick = function() {
        changePage(currentState.currentPage + 1);
    };
    container.appendChild(nextBtn);
}

// 启动
// Last updated: 2026-02-05
if (document.getElementById('school-filters')) {
    init();
}

// 暴露books变量到全局作用域
if (typeof window !== 'undefined') {
    window.books = books;
}
`;
    
    // 创建Blob对象
    const blob = new Blob([fileContent], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    
    // 创建下载链接
    const a = document.createElement('a');
    a.href = url;
    a.download = 'books.js';
    a.style.display = 'none';
    document.body.appendChild(a);
    
    // 触发下载
    a.click();
    
    // 清理
    setTimeout(function() {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
    
    // 显示保存成功提示
    const dataMessage = document.getElementById('data-message');
    if (dataMessage) {
        dataMessage.innerHTML = '<div class="message success">数据保存成功！请将下载的books.js文件替换到项目根目录。</div>';
    }
    
    console.log('数据已保存为books.js，请将下载的文件替换到项目根目录。');
}
