(function () {
  'use strict';

  angular
    .module('dsaTutorApp')
    .controller('DashboardController', DashboardController);

  DashboardController.$inject = ['$location', 'AuthService', 'CourseService'];

  function DashboardController($location, AuthService, CourseService) {
    var vm = this;

    vm.user = AuthService.getUser() || { username: 'admin', fullName: 'Admin User' };
    vm.course = CourseService.getCourseTree();

    vm.openChapter = openChapter;
    vm.unlockAll = unlockAll;
    vm.resetProgress = resetProgress;
    vm.logout = logout;

    function openChapter(chapter) {
      if (!chapter.isUnlocked) {
        return;
      }
      $location.path('/chapter/' + chapter.id);
    }

    function unlockAll() {
      CourseService.unlockAllChapters();
      vm.course = CourseService.getCourseTree();
    }

    function resetProgress() {
      CourseService.resetProgress();
      vm.course = CourseService.getCourseTree();
    }

    function logout() {
      AuthService.logout();
      $location.path('/login');
    }
  }
})();
