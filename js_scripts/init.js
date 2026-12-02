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

document.getElementById('globalSearchInput').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        triggerSearch();
    }
});

document.getElementById('globalSearchInput').addEventListener('input', function (e) {
    if (this.value.trim() === '' && currentSearchQuery !== '') {
        currentSearchQuery = '';
        triggerSearch();
    }
});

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
        }if (target.closest('#loginSection') && target.tagName === 'INPUT') {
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
    }
});

attachCharCounter(document.getElementById('newCommentContent'), 1000);