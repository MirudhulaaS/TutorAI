(function () {
  'use strict';

  angular
    .module('dsaTutorApp')
    .controller('SignupController', SignupController);

  SignupController.$inject = ['$location', 'AuthService'];

  function SignupController($location, AuthService) {
    var vm = this;

    vm.form = {
      fullName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: ''
    };
    vm.showPassword = false;
    vm.isLoading = false;
    vm.errorMessage = '';

    vm.togglePassword = togglePassword;
    vm.submitSignup = submitSignup;

    function togglePassword() {
      vm.showPassword = !vm.showPassword;
    }

    function submitSignup(signupForm) {
      vm.errorMessage = '';

      if (signupForm && signupForm.$invalid) {
        vm.errorMessage = 'Please complete all required fields with a valid email.';
        return;
      }

      if (vm.form.password !== vm.form.confirmPassword) {
        vm.errorMessage = 'Passwords do not match.';
        return;
      }

      vm.isLoading = true;

      AuthService.signup({
        fullName: vm.form.fullName,
        username: vm.form.username,
        email: vm.form.email,
        password: vm.form.password
      })
        .then(function () {
          $location.path('/dashboard');
        })
        .catch(function (err) {
          vm.errorMessage = (err && err.message) || 'Could not create account. Please try again.';
        })
        .finally(function () {
          vm.isLoading = false;
        });
    }
  }
})();
