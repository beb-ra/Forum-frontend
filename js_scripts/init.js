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
	closeProfileEditModal();
	closeCreatePostModal();
    }
});

// Точка входа
(async function init() {
    try {
        const token = getToken();
        if (token && isTokenExpired(token)) {
            localStorage.removeItem('token');
            localStorage.removeItem('username');
            localStorage.removeItem('userId');
        }
        await ensureTagsLoaded();
        await loadSubforums();
        await router();
    } finally {
        const loading = document.getElementById('loadingSection');
        if (loading) loading.classList.add('hidden');
    }
})();

window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        window.location.reload();
    }
});

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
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
    let subforumSearchTimer = null;
    subforumSearchInput.addEventListener('input', (e) => {
        clearTimeout(subforumSearchTimer);
        subforumSearchTimer = setTimeout(() => {
            loadSubforums(e.target.value);
        }, 250);
    });
}

const globalSearchInput = document.getElementById('globalSearchInput');
if (globalSearchInput) {
    let searchTimer = null;
    globalSearchInput.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
            triggerSearch();
        }, 350);
    });
}

async function router() {
    const params = new URLSearchParams(window.location.search);
    const postId = params.get('post');
    const profileId = params.get('profile');

    if (profileId) {
        const pid = parseInt(profileId, 10);
        if (!isNaN(pid)) {
            await showProfilePage(pid);
            return;
        }
    }
    if (postId) {
        showPostDetail(postId);
        return;
    }

    isShowingUsers = Boolean(params.get('users'));
    isShowingMyPosts = Boolean(params.get('my-posts'));
    currentSubforumId = params.get('subforum') ? parseInt(params.get('subforum'), 10) : null;
    currentTagId = params.get('tag') ? parseInt(params.get('tag'), 10) : null;
    currentSearchQuery = params.get('search') || '';
    currentPostsPage = 1;
    currentUsersPage = 1;

    const searchInput = document.getElementById('globalSearchInput');
    if (searchInput) searchInput.value = currentSearchQuery;

    await showApp();
}

function navigateTo(url) {
    closeAdminToolsModal();
    closeModeratorToolsModal();
    closeSubforumInfoModal();

    if (window.location.pathname + window.location.search === url) return;
    window.history.pushState({}, '', url);
    router();
}
window.addEventListener('popstate', router);

document.addEventListener('click', (e) => {
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const link = e.target.closest('a[href^="?"]');
    if (!link || link.target === '_blank') return;
    e.preventDefault();
    navigateTo(link.getAttribute('href'));
});

document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            if (overlay.id === 'confirmModal') {
                closeConfirmModal(false);
                return;
            }
            if (overlay.id === 'alertModal') {
                closeAlertModal();
                return;
            }
            overlay.classList.remove('open');
            if (overlay.id === 'subforumInfoModal') {
                editingSubforumId = null;
            }
        }
    });
});

const backToTopBtn = document.getElementById('backToTopBtn');
if (backToTopBtn) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            backToTopBtn.style.display = 'block';
        } else {
            backToTopBtn.style.display = 'none';
        }
    });
}