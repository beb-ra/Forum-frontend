	async function login(btn) {
	  return withBtnLock(btn, async () => {
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

	    if (!email || !password) {
            	showMessage('Заполните все поля');
            	return;
            }

            if (email.length > 255) {
            	showMessage('Email слишком длинный');
            	return;
            }

            if (password.length > 100) {
            	showMessage('Пароль слишком длинный');
            	return;
            }

            try {
                const res = await fetch(`${API_URL}/api/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                if (!res.ok) { showMessage(await parseApiError(res, 'Ошибка входа')); return; }

                const data = await res.json();
                setToken(data.token);
                localStorage.setItem('username', data.username);
                if (data.userId != null) localStorage.setItem('userId', data.userId);

                document.getElementById('loginEmail').value = '';
                document.getElementById('loginPassword').value = '';
                await router();
            } catch (e) {
                showMessage('Ошибка: ' + e.message);
            }
        });
}

        async function register(btn) {
	  return withBtnLock(btn, async () => {
            const username = document.getElementById('regUsername').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;

	    if (!username || !email || !password) {
        	showMessage('Заполните все поля');
        	return;
    	    }

	    if (username.length > 50) {
        	showMessage('Имя пользователя слишком длинное');
        	return;
    	    }
    	    if (email.length > 255) {
        	showMessage('Email слишком длинный');
        	return;
    	    }
    	    if (password.length > 100) {
        	showMessage('Пароль слишком длинный');
        	return;
    	    }

    	    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    	    if (!emailRegex.test(email)) {
        	showMessage('Введите корректный адрес электронной почты');
        	return;
    	    }

            try {
                const res = await fetch(`${API_URL}/api/auth/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email, password })
                });

                if (!res.ok) { showMessage(await parseApiError(res, 'Ошибка регистрации')); return; }

                const data = await res.json();
                setToken(data.token);
                localStorage.setItem('username', data.username);
                if (data.userId != null) localStorage.setItem('userId', data.userId);

                document.getElementById('regUsername').value = '';
                document.getElementById('regEmail').value = '';
                document.getElementById('regPassword').value = '';

                await router();
            } catch (e) {
                showMessage('Ошибка: ' + e.message);
            }
        });
}

        function logout() {
            clearToken();
            currentSubforumId = null;
	    window.history.replaceState({}, '', window.location.pathname);
            showLogin();
        }