// Закрытие модалок по Esc
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        const alertModal = document.getElementById('alertModal');
        if (alertModal && alertModal.classList.contains('open')) {
            closeAlertModal();
            return;
        }
        closeConfirmModal();
        closeRolesModal();
        closeBanModal();
        closeEmailModal();
        closePasswordModal();
        closeAdminToolsModal();
        closeModeratorToolsModal();
	closeSubforumInfoModal();
	closeSubforumInfoModal();
    }
});

// Точка входа
(async function init() {
    const params = new URLSearchParams(window.location.search);
    const postId = params.get('post');
    const profileId = params.get('profile');
    const subforumParam = params.get('subforum');
    const myPostsParam = params.get('my-posts');
    const searchParam = params.get('search');
    const tagParam = params.get('tag');
    const usersParam = params.get('users');

    if (getToken()) {
        try {
            const res = await fetch(`${API_URL}/api/users/me`, {
                headers: { 'Authorization': 'Bearer ' + getToken() }
            });
            if (res.status === 401 || res.status === 404) {
                clearToken();
            } else {
		loadNotifications();
	    }
        } catch (e) {
            console.warn("Сервер недоступен, проверка токена пропущена");
        }
    }

    await ensureTagsLoaded();

    if (profileId) {
        await loadSubforums();
        showProfilePage(parseInt(profileId, 10));
        return;
    }

    if (postId) {
        await loadSubforums();
        showPostDetail(postId);
        return;
    }

    if (usersParam) {
    	isShowingUsers = true;
    } else if (myPostsParam) {
    	isShowingMyPosts = true;
    }
    
    if (subforumParam) {
        currentSubforumId = parseInt(subforumParam, 10);
    }
    if (tagParam) {
        currentTagId = parseInt(tagParam, 10);
    }

    if (searchParam) {
        currentSearchQuery = searchParam;
        setTimeout(() => {
            const searchInput = document.getElementById('globalSearchInput');
            if (searchInput) searchInput.value = searchParam;
        }, 100);
    }

    if (getToken()) {
        showApp();
    } else {
        showLogin();
    }
})();

window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        window.location.reload();
    }
});

window.addEventListener('scroll', function() {
    const btn = document.getElementById('backToTopBtn');
    if (!btn) return;

    if (window.scrollY > 300) {
        btn.style.display = 'block';
    } else {
        btn.style.display = 'none';
    }
});

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

const globalSearchInput = document.getElementById('globalSearchInput');
if (globalSearchInput) {
    let globalSearchTimer;

    globalSearchInput.addEventListener('input', function () {
        clearTimeout(globalSearchTimer);
        if (this.value.trim() === '') {
            if (currentSearchQuery !== '') {
                triggerSearch();
            }
            return;
        }
        globalSearchTimer = setTimeout(() => {
            triggerSearch();
        }, 300);
    });

    globalSearchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            clearTimeout(globalSearchTimer);
            triggerSearch();
        }
    });
}

document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        const target = e.target;
	if (!target) return;

	if (target.closest('#loginSection') && target.tagName === 'INPUT') {
            e.preventDefault();
            const inputs = [...document.querySelectorAll('#loginSection input')];
            const nextInput = inputs[inputs.indexOf(target) + 1];

            if (nextInput) {
                nextInput.focus();
            } else {
                const loginBtn = document.querySelector('#loginSection button');
                if (loginBtn) login(loginBtn);
            }
            return;
        }

        if (target.closest('#registerSection') && target.tagName === 'INPUT') {
            e.preventDefault();
            const inputs = [...document.querySelectorAll('#registerSection input')];
            const nextInput = inputs[inputs.indexOf(target) + 1];

            if (nextInput) {
                nextInput.focus();
            } else {
                const regBtn = document.querySelector('#registerSection button');
                if (regBtn) register(regBtn);
            }
            return;
        }

	if (target.closest('#emailModal') && target.tagName === 'INPUT') {
            e.preventDefault();
            const inputs = [...document.querySelectorAll('#emailModal input')];
            const nextInput = inputs[inputs.indexOf(target) + 1];

            if (nextInput) {
                nextInput.focus();
            } else {
                const saveBtn = document.querySelector('#emailModal button.success');
                if (saveBtn) saveEmail(saveBtn);
            }
            return;
        }

        if (target.closest('#passwordModal') && target.tagName === 'INPUT') {
            e.preventDefault();
            const inputs = [...document.querySelectorAll('#passwordModal input')];
            const nextInput = inputs[inputs.indexOf(target) + 1];

            if (nextInput) {
                nextInput.focus();
            } else {
                const saveBtn = document.querySelector('#passwordModal button.success');
                if (saveBtn) savePassword(saveBtn);
            }
            return;
        }

        if (target && target.id === 'newCommentContent') {
            e.preventDefault();
            const submitBtn = document.querySelector('#commentFormContainer button.success');
            submitComment(submitBtn);
	    return;
        }

	if (target.id && target.id.startsWith('editCommentText-')) {
            e.preventDefault();
            const commentId = parseInt(target.id.replace('editCommentText-', ''), 10);
            const saveBtn = document.querySelector(`#comment-${commentId} button.success`);
            if (saveBtn) saveEditedComment(commentId, saveBtn);
            return;
        }

        if (target && target.id && target.id.startsWith('reply-text-')) {
            e.preventDefault();
            const commentId = parseInt(target.id.replace('reply-text-', ''), 10);
            const submitBtn = document.querySelector(`#reply-form-${commentId} button.success`);
            submitReply(commentId, submitBtn);
	    return;
        }

	const alertModal = document.getElementById('alertModal');
        if (alertModal && alertModal.classList.contains('open')) {
            e.preventDefault();
            closeAlertModal();
            return;
        }

        const confirmModal = document.getElementById('confirmModal');
        if (confirmModal && confirmModal.classList.contains('open')) {
            e.preventDefault();
            confirmYes();
            return;
        }

	// переход с названия подфорума на описание при создании
     if (target.id === 'newSubforumName') {
         e.preventDefault();
         const descInput = document.getElementById('newSubforumDescription');
         if (descInput) descInput.focus();
         return;
     }

     // переход с названия подфорума на описание при редактировании
     if (target.id === 'editSubforumNameInput') {
         e.preventDefault();
         const descInput = document.getElementById('editSubforumDescInput');
         if (descInput) descInput.focus();
         return;
     }
    }
});

attachCharCounter(document.getElementById('newCommentContent'), 1000);
attachCharCounter(document.getElementById('newSubforumDescription'), 10000);

(function initSidebarSync() {
    const contentEl = document.querySelector('.content');
    const subforumsListEl = document.getElementById('subforumsList');
    const sidebarEl = document.querySelector('.sidebar');
    if (!contentEl || !subforumsListEl || !sidebarEl) return;

    const updateHeight = () => {
        if (window.innerWidth <= 768) {
            subforumsListEl.style.maxHeight = '260px';
            return;
        }
	// Вычитание высоты шапки сайдбара и внутренних отступов
        const availableHeight = contentEl.offsetHeight - 75;
        subforumsListEl.style.maxHeight = Math.max(150, availableHeight) + 'px';
    };

    const observer = new ResizeObserver(updateHeight);
    observer.observe(contentEl);
    window.addEventListener('resize', updateHeight);
    updateHeight();
})();

const subforumSearchInput = document.getElementById('subforumSearchInput');
if (subforumSearchInput) {
    let subSearchTimer;

    subforumSearchInput.addEventListener('input', function () {
        clearTimeout(subSearchTimer);
        if (this.value.trim() === '') {
            loadSubforums('');
            return;
        }
        subSearchTimer = setTimeout(() => {
            loadSubforums(this.value);
        }, 250);
    });

    subforumSearchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            clearTimeout(subSearchTimer);
            loadSubforums(this.value);
        }
    });
}