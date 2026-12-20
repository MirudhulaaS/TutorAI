(function () {
  'use strict';

  angular
    .module('dsaTutorApp')
    .factory('AuthService', AuthService);

  AuthService.$inject = ['$http', '$q', '$window'];

  var TOKEN_KEY = 'dsa_tutor_token';
  var USER_KEY = 'dsa_tutor_user';
  var LOCAL_USERS_KEY = 'dsa_tutor_users';

  // Initial local credentials until Milestone 3 FastAPI auth is wired up.
  var INITIAL_CREDENTIALS = {
    username: 'admin',
    email: 'admin@dsatutor.local',
    password: 'admin',
    fullName: 'Admin User',
    role: 'admin'
  };

  function AuthService($http, $q, $window) {
    return {
      login: login,
      signup: signup,
      logout: logout,
      isAuthenticated: isAuthenticated,
      getToken: getToken,
      getUser: getUser
    };

    function isBackendUnavailable(error) {
      return Boolean(
        error &&
        (error.status === -1 ||
          error.status === 404 ||
          error.status === 405 ||
          error.status === 501 ||
          error.status === 502 ||
          error.status === 503)
      );
    }

    function login(username, password) {
      var trimmedUser = (username || '').trim();
      var rawPassword = password || '';

      if (!trimmedUser || !rawPassword) {
        return $q.reject({ message: 'Please enter both username and password.' });
      }

      // Skip backend call when opened directly from disk.
      if ($window.location.protocol === 'file:') {
        return verifyLocalCredentials(trimmedUser, rawPassword);
      }

      return $http
        .post('/api/auth/login', {
          username: trimmedUser,
          email: trimmedUser,
          password: rawPassword
        })
        .then(function (response) {
          var data = response.data || {};
          var token = data.access_token || data.token;
          var user = data.user || { username: trimmedUser, fullName: trimmedUser };

          if (!token) {
            return $q.reject({ message: 'Authentication response missing token.' });
          }

          persistSession(token, user);
          return user;
        })
        .catch(function (error) {
          // Fall back to local credentials when backend API is not yet running
          // (e.g. static python http.server returns 501 for POST).
          if (isBackendUnavailable(error)) {
            return verifyLocalCredentials(trimmedUser, rawPassword);
          }

          var msg = (error && error.data && (error.data.detail || error.data.message)) ||
            'Invalid username or password.';
          return $q.reject({ message: msg });
        });
    }

    function signup(payload) {
      var fullName = (payload && payload.fullName ? payload.fullName : '').trim();
      var username = (payload && payload.username ? payload.username : '').trim();
      var email = (payload && payload.email ? payload.email : '').trim().toLowerCase();
      var password = (payload && payload.password) || '';

      if (!fullName || !username || !email || !password) {
        return $q.reject({ message: 'All fields are required.' });
      }

      if (password.length < 4) {
        return $q.reject({ message: 'Password must be at least 4 characters.' });
      }

      if ($window.location.protocol === 'file:') {
        return registerLocalUser({
          fullName: fullName,
          username: username,
          email: email,
          password: password
        });
      }

      return $http
        .post('/api/auth/signup', {
          full_name: fullName,
          username: username,
          email: email,
          password: password
        })
        .then(function (response) {
          var data = response.data || {};
          var token = data.access_token || data.token;
          var user = data.user || {
            username: username,
            email: email,
            fullName: fullName,
            role: 'learner'
          };

          if (token) {
            persistSession(token, user);
          } else {
            persistSession('local-dev-token-' + btoa(username + ':' + Date.now()), user);
          }
          return user;
        })
        .catch(function (error) {
          if (isBackendUnavailable(error)) {
            return registerLocalUser({
              fullName: fullName,
              username: username,
              email: email,
              password: password
            });
          }

          var msg = (error && error.data && (error.data.detail || error.data.message)) ||
            'Could not create account. Please try again.';
          return $q.reject({ message: msg });
        });
    }

    function getLocalUsers() {
      var raw = $window.localStorage.getItem(LOCAL_USERS_KEY);
      if (!raw) {
        return [];
      }
      try {
        var parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    function saveLocalUsers(users) {
      $window.localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
    }

    function registerLocalUser(newUser) {
      var lowerUsername = newUser.username.toLowerCase();
      var lowerEmail = newUser.email.toLowerCase();
      var users = getLocalUsers();

      if (lowerUsername === INITIAL_CREDENTIALS.username || lowerEmail === INITIAL_CREDENTIALS.email) {
        return $q.reject({ message: 'Username or email is already taken.' });
      }

      var duplicate = users.some(function (u) {
        return (
          (u.username && u.username.toLowerCase() === lowerUsername) ||
          (u.email && u.email.toLowerCase() === lowerEmail)
        );
      });

      if (duplicate) {
        return $q.reject({ message: 'An account with this username or email already exists.' });
      }

      var storedUser = {
        fullName: newUser.fullName,
        username: newUser.username,
        email: newUser.email,
        password: newUser.password,
        role: 'learner'
      };

      users.push(storedUser);
      saveLocalUsers(users);

      var sessionUser = {
        fullName: storedUser.fullName,
        username: storedUser.username,
        email: storedUser.email,
        role: storedUser.role
      };
      persistSession('local-dev-token-' + btoa(storedUser.username + ':' + Date.now()), sessionUser);
      return $q.resolve(sessionUser);
    }

    function verifyLocalCredentials(identifier, password) {
      var lowerId = identifier.toLowerCase();

      if (
        (lowerId === INITIAL_CREDENTIALS.username || lowerId === INITIAL_CREDENTIALS.email) &&
        password === INITIAL_CREDENTIALS.password
      ) {
        var adminUser = {
          username: INITIAL_CREDENTIALS.username,
          email: INITIAL_CREDENTIALS.email,
          fullName: INITIAL_CREDENTIALS.fullName,
          role: INITIAL_CREDENTIALS.role
        };
        persistSession('local-dev-token-' + btoa(adminUser.username + ':' + Date.now()), adminUser);
        return $q.resolve(adminUser);
      }

      var users = getLocalUsers();
      var matched = null;
      for (var i = 0; i < users.length; i++) {
        var u = users[i];
        var matchesIdentifier =
          (u.username && u.username.toLowerCase() === lowerId) ||
          (u.email && u.email.toLowerCase() === lowerId);
        if (matchesIdentifier && u.password === password) {
          matched = u;
          break;
        }
      }

      if (matched) {
        var sessionUser = {
          username: matched.username,
          email: matched.email,
          fullName: matched.fullName,
          role: matched.role || 'learner'
        };
        persistSession('local-dev-token-' + btoa(sessionUser.username + ':' + Date.now()), sessionUser);
        return $q.resolve(sessionUser);
      }

      return $q.reject({ message: 'Invalid credentials. Try admin / admin or create an account.' });
    }

    function persistSession(token, user) {
      $window.localStorage.setItem(TOKEN_KEY, token);
      $window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    }

    function logout() {
      $window.localStorage.removeItem(TOKEN_KEY);
      $window.localStorage.removeItem(USER_KEY);
    }

    function getToken() {
      return $window.localStorage.getItem(TOKEN_KEY);
    }

    function getUser() {
      var raw = $window.localStorage.getItem(USER_KEY);
      if (!raw) {
        return null;
      }
      try {
        return JSON.parse(raw);
      } catch (e) {
        return null;
      }
    }

    function isAuthenticated() {
      return Boolean(getToken());
    }
  }
})();
