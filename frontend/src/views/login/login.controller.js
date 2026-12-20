(function () {
  'use strict';

  angular
    .module('dsaTutorApp')
    .controller('LoginController', LoginController);

  LoginController.$inject = ['$location', 'AuthService'];

  function LoginController($location, AuthService) {
    var vm = this;

    vm.credentials = {
      username: '',
      password: ''
    };
    vm.showPassword = false;
    vm.isLoading = false;
    vm.errorMessage = '';

    vm.togglePassword = togglePassword;
    vm.fillDemoCredentials = fillDemoCredentials;
    vm.submitLogin = submitLogin;

    function togglePassword() {
      vm.showPassword = !vm.showPassword;
    }

    function fillDemoCredentials() {
      vm.credentials.username = 'admin';
      vm.credentials.password = 'admin';
      vm.errorMessage = '';
    }

    function submitLogin(form) {
      vm.errorMessage = '';

      if (form && form.$invalid) {
        vm.errorMessage = 'Please enter both username and password.';
        return;
      }

      vm.isLoading = true;

      AuthService.login(vm.credentials.username, vm.credentials.password)
        .then(function () {
          $location.path('/dashboard');
        })
        .catch(function (err) {
          vm.errorMessage = (err && err.message) || 'Sign in failed. Please try again.';
        })
        .finally(function () {
          vm.isLoading = false;
        });
    }
  }
})();
