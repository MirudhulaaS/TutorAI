(function () {
  'use strict';

  angular
    .module('dsaTutorApp')
    .factory('AuthInterceptor', AuthInterceptor)
    .config(registerInterceptor);

  AuthInterceptor.$inject = ['$q', '$location', '$window'];

  function AuthInterceptor($q, $location, $window) {
    return {
      request: function (config) {
        var token = $window.localStorage.getItem('dsa_tutor_token');
        if (token && config.url && config.url.indexOf('/api/') === 0) {
          config.headers = config.headers || {};
          config.headers.Authorization = 'Bearer ' + token;
        }
        return config;
      },
      responseError: function (rejection) {
        if (rejection && rejection.status === 401) {
          $window.localStorage.removeItem('dsa_tutor_token');
          $window.localStorage.removeItem('dsa_tutor_user');
          $location.path('/login');
        }
        return $q.reject(rejection);
      }
    };
  }

  registerInterceptor.$inject = ['$httpProvider'];

  function registerInterceptor($httpProvider) {
    $httpProvider.interceptors.push('AuthInterceptor');
  }
})();
