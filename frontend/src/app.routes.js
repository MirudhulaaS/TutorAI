(function () {
  'use strict';

  angular
    .module('dsaTutorApp')
    .config(configureRoutes);

  configureRoutes.$inject = ['$routeProvider', '$locationProvider'];

  function configureRoutes($routeProvider, $locationProvider) {
    $locationProvider.hashPrefix('');

    $routeProvider
      .when('/home', {
        templateUrl: 'views/home/home.html',
        controller: 'HomeController',
        controllerAs: 'vm',
        public: true
      })
      .when('/login', {
        templateUrl: 'views/login/login.html',
        controller: 'LoginController',
        controllerAs: 'vm',
        public: true
      })
      .when('/signup', {
        templateUrl: 'views/signup/signup.html',
        controller: 'SignupController',
        controllerAs: 'vm',
        public: true
      })
      .when('/dashboard', {
        templateUrl: 'views/dashboard/dashboard.html',
        controller: 'DashboardController',
        controllerAs: 'vm'
      })
      .when('/chapter/:chapterId', {
        templateUrl: 'views/chapter/chapter.html',
        controller: 'ChapterController',
        controllerAs: 'vm'
      })
      .otherwise({
        redirectTo: '/home'
      });
  }
})();
