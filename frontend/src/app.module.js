(function () {
  'use strict';

  angular
    .module('dsaTutorApp', ['ngRoute'])
    .run(runBlock);

  runBlock.$inject = ['$rootScope', '$location', 'AuthService'];

  function runBlock($rootScope, $location, AuthService) {
    $rootScope.$on('$routeChangeStart', function (event, next) {
      var isPublicRoute = next && next.$$route && next.$$route.public === true;

      if (!isPublicRoute && !AuthService.isAuthenticated()) {
        event.preventDefault();
        $location.path('/login');
      } else if (isPublicRoute && AuthService.isAuthenticated() &&
          ($location.path() === '/login' || $location.path() === '/signup')) {
        event.preventDefault();
        $location.path('/dashboard');
      }
    });
  }
})();
