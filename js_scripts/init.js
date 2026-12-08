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

	const authForm = target.closest('#loginForm, #registerForm, #emailForm, #passwordForm');
        if (authForm && target.tagName === 'INPUT') {
            const inputs = [...authForm.querySelectorAll('input')];
            const nextInput = inputs[inputs.indexOf(target) + 1];
            if (nextInput) {
                e.preventDefault();
                nextInput.focus();
            }
            return;
        }

        if (target && target.id === 'newCommentContent') {
            e.preventDefault();
            const submitBtn = document.querySelector('#commentFormContainer button.success');
            submitComment(submitBtn);
	    return;
        }

	if (target.id === 'postTitle') {
            e.preventDefault();
            const contentInput = document.getElementById('postContent');
            if (contentInput) contentInput.focus();
            return;
        }

        if (target.id === 'editPostTitle') {
            e.preventDefault();
            const contentInput = document.getElementById('editPostContent');
            if (contentInput) contentInput.focus();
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
    if (target.id === 'newTagName') {
    	e.preventDefault();
    	const createBtn = target.parentElement?.querySelector('button');
    	createTag(createBtn);
    	return;
    }
  }
});

attachCharCounter(document.getElementById('newCommentContent'), 1000);
attachCharCounter(document.getElementById('newSubforumName'), 50);
attachCharCounter(document.getElementById('newSubforumDescription'), 10000);
attachCharCounter(document.getElementById('postTitle'), 255);
attachCharCounter(document.getElementById('postContent'), 10000);
attachCharCounter(document.getElementById('newTagName'), 20);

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