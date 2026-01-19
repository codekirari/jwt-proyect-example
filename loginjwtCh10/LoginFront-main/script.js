// URL base de la API
const API_URL = 'http://localhost:8080/auth';

// ---------- LOGIN ----------
const loginForm = document.getElementById('login-form');

if (loginForm) {
  loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('error-message');

    errorDiv.textContent = '';

    try {
      const response = await fetch(`${API_URL}/loginConDTO`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: username,
          password: password
        }) // UserDto tiene username y password
      });

      if (response.ok) {
        // backend devuelve TEXTO PLANO (solo el JWT)
        const token = await response.text();
        localStorage.setItem('jwt', token);
        window.location.href = 'protected.html';
      } else {
        const errorMessage = await response.text();
        errorDiv.textContent = `Error en el login: ${errorMessage}`;
      }
    } catch (error) {
      console.error('Error during login:', error);
      errorDiv.textContent = 'Error de conexión con el servidor.';
    }
  });
}

// ---------- LOGOUT ----------
function logout() {
  localStorage.removeItem('jwt');
  window.location.href = 'login.html';
}

// Asociar logout al link en protected.html (si existe)
const logoutLink = document.getElementById('logout-link');
if (logoutLink) {
  logoutLink.addEventListener('click', function (event) {
    event.preventDefault();
    logout();
  });
}

// ---------- CARGAR RECURSO PROTEGIDO ----------
document.addEventListener('DOMContentLoaded', async () => {
  const protectedDataDiv = document.getElementById('protected-data');
  if (!protectedDataDiv) return; // si no estamos en protected.html, no hacemos nada

  const token = localStorage.getItem('jwt');

  if (!token) {
    protectedDataDiv.textContent = 'No hay token, por favor inicia sesión.';
    return;
  }

  try {
    const response = await fetch(`${API_URL}/resource`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      const data = await response.text();
      protectedDataDiv.textContent = data; // "Este es un recurso protegido!"
    } else if (response.status === 401 || response.status === 403) {
      protectedDataDiv.textContent = 'Token inválido o expirado. Vuelve a iniciar sesión.';
      localStorage.removeItem('jwt'); // limpiar token inválido
    } else {
      protectedDataDiv.textContent = 'No se pudo acceder al recurso protegido.';
    }
  } catch (error) {
    console.error('Error al obtener recurso protegido:', error);
    protectedDataDiv.textContent = 'Error al conectar con el servidor.';
  }
});
