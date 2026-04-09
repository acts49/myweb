document.addEventListener('DOMContentLoaded', () => {
    const boardForm = document.getElementById('boardForm');
    const postList = document.getElementById('postList');
    const postCount = document.getElementById('postCount');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalBody = document.getElementById('modalBody');
    const closeModal = document.getElementById('closeModal');
    const toast = document.getElementById('toast');

    const listSection = document.getElementById('listSection');
    const writeSection = document.getElementById('writeSection');
    const showWriteBtn = document.getElementById('showWriteBtn');
    const cancelWriteBtn = document.getElementById('cancelWriteBtn');
    const formTitle = document.getElementById('formTitle');
    const submitBtn = document.getElementById('submitBtn');
    const postIdInput = document.getElementById('postId');

    // Load posts from localStorage
    let posts = JSON.parse(localStorage.getItem('freeBoardPosts')) || [];

    // Render initial list
    renderPosts();

    // Toggle Sections
    showWriteBtn.addEventListener('click', () => {
        openWriteForm();
    });

    cancelWriteBtn.addEventListener('click', () => {
        closeWriteForm();
    });

    function openWriteForm(editId = null) {
        boardForm.reset();
        postIdInput.value = '';
        
        if (editId) {
            const post = posts.find(p => p.id === editId);
            if (post) {
                formTitle.textContent = '게시글 수정하기';
                submitBtn.innerHTML = '<i data-lucide="save"></i> 수정 완료';
                postIdInput.value = post.id;
                document.getElementById('userName').value = post.name;
                document.getElementById('userEmail').value = post.email;
                document.getElementById('postTitle').value = post.title;
                document.getElementById('postContent').value = post.content;
            }
        } else {
            formTitle.textContent = '새 게시글 작성';
            submitBtn.innerHTML = '<i data-lucide="send"></i> 게시글 등록하기';
        }

        listSection.style.display = 'none';
        writeSection.style.display = 'block';
        window.scrollTo(0, 0);
        if (window.lucide) window.lucide.createIcons();
    }

    function closeWriteForm() {
        writeSection.style.display = 'none';
        listSection.style.display = 'block';
        window.scrollTo(0, 0);
    }

    // Handle Form Submission
    boardForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const id = postIdInput.value;
        const postData = {
            name: document.getElementById('userName').value,
            email: document.getElementById('userEmail').value,
            title: document.getElementById('postTitle').value,
            content: document.getElementById('postContent').value,
        };

        if (id) {
            // Update existing post
            const index = posts.findIndex(p => p.id == id);
            if (index !== -1) {
                posts[index] = { ...posts[index], ...postData, date: new Date().toLocaleString('ko-KR') + ' (수정됨)' };
                showToast('게시글이 수정되었습니다.');
            }
        } else {
            // Create new post
            const newPost = {
                id: Date.now(),
                ...postData,
                date: new Date().toLocaleString('ko-KR')
            };
            posts.unshift(newPost);
            showToast('게시글이 성공적으로 등록되었습니다!');
        }

        savePosts();
        renderPosts();
        closeWriteForm();
    });

    // Save to localStorage
    function savePosts() {
        localStorage.setItem('freeBoardPosts', JSON.stringify(posts));
    }

    // Render Posts in List
    function renderPosts() {
        if (posts.length === 0) {
            postList.innerHTML = `
                <div class="empty-state">
                    <i data-lucide="message-square-dashed"></i>
                    <p>아직 등록된 게시글이 없습니다. 첫 번째 게시글을 작성해 보세요!</p>
                </div>
            `;
            postCount.textContent = '총 0개의 게시글';
        } else {
            postList.innerHTML = posts.map(post => `
                <div class="post-item" onclick="handlePostClick(event, ${post.id})">
                    <div class="post-meta">
                        <span>${post.name}</span>
                        <span>${post.date}</span>
                    </div>
                    <div class="post-title">${escapeHTML(post.title)}</div>
                    <div class="post-preview">${escapeHTML(post.content)}</div>
                    <div class="post-actions">
                        <button class="action-btn edit" onclick="editPost(event, ${post.id})">
                            <i data-lucide="edit-3" style="width:14px; height:14px; margin-right:4px;"></i> 수정
                        </button>
                        <button class="action-btn delete" onclick="deletePost(event, ${post.id})">
                            <i data-lucide="trash-2" style="width:14px; height:14px; margin-right:4px;"></i> 삭제
                        </button>
                    </div>
                </div>
            `).join('');
            postCount.textContent = `총 ${posts.length}개의 게시글`;
        }
        
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }

    // Handle Item Click (Distinguish between Card Click and Action Click)
    window.handlePostClick = (event, id) => {
        if (event.target.closest('.action-btn')) return;
        viewPostDetail(id);
    };

    // View Detailed Post
    window.viewPostDetail = (id) => {
        const post = posts.find(p => p.id === id);
        if (!post) return;

        modalBody.innerHTML = `
            <div class="post-info">
                <h2>${escapeHTML(post.title)}</h2>
                <div class="info-item"><strong>작성자:</strong> ${escapeHTML(post.name)} (${escapeHTML(post.email)})</div>
                <div class="info-item"><strong>작성일:</strong> ${escapeHTML(post.date)}</div>
            </div>
            <div class="post-content-full">${escapeHTML(post.content)}</div>
            <div style="margin-top: 2rem; display: flex; justify-content: flex-end; gap: 1rem;">
                <button onclick="editPostFromModal(${post.id})" style="background: var(--edit); font-size: 0.9rem; padding: 0.6rem 1.2rem;">수정하기</button>
                <button onclick="closeModalWindow()" style="background: rgba(255,255,255,0.1); font-size: 0.9rem; padding: 0.6rem 1.2rem;">닫기</button>
            </div>
        `;

        modalOverlay.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    };

    // Edit Post Logic
    window.editPost = (event, id) => {
        if (event) event.stopPropagation();
        openWriteForm(id);
    };

    window.editPostFromModal = (id) => {
        closeModalWindow();
        openWriteForm(id);
    };

    // Delete Post Logic
    window.deletePost = (event, id) => {
        if (event) event.stopPropagation();
        if (confirm('정말로 이 게시글을 삭제하시겠습니까?')) {
            posts = posts.filter(p => p.id !== id);
            savePosts();
            renderPosts();
            showToast('게시글이 삭제되었습니다.');
        }
    };

    // Close Modal
    function closeModalWindow() {
        modalOverlay.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    window.closeModalWindow = closeModalWindow;
    closeModal.onclick = closeModalWindow;
    modalOverlay.onclick = (e) => {
        if (e.target === modalOverlay) closeModalWindow();
    };

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    function escapeHTML(str) {
        const p = document.createElement('p');
        p.textContent = str;
        return p.innerHTML;
    }
});
