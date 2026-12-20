(function () {
  'use strict';

  angular
    .module('dsaTutorApp')
    .controller('ChapterController', ChapterController);

  ChapterController.$inject = ['$routeParams', '$location', 'CourseService', 'AuthService'];

  function ChapterController($routeParams, $location, CourseService, AuthService) {
    var vm = this;

    vm.user = AuthService.getUser() || { username: 'admin' };
    vm.data = CourseService.getChapter($routeParams.chapterId);

    if (!vm.data || !vm.data.chapter.isUnlocked) {
      $location.path('/dashboard');
      return;
    }

    vm.chapter = vm.data.chapter;
    vm.module = vm.data.module;
    vm.nextChapterId = vm.data.nextChapterId;

    vm.testMode = false;
    vm.currentQuestionIdx = 0;
    vm.selectedOption = null;
    vm.answerSubmitted = false;
    vm.correctCount = 0;
    vm.testFinished = false;
    vm.finalScorePct = 0;

    vm.markAsRead = markAsRead;
    vm.startTest = startTest;
    vm.exitTest = exitTest;
    vm.selectOption = selectOption;
    vm.submitAnswer = submitAnswer;
    vm.nextQuestion = nextQuestion;
    vm.goToNextChapter = goToNextChapter;
    vm.backToCourse = backToCourse;

    function refreshChapter() {
      var updated = CourseService.getChapter(vm.chapter.id);
      if (updated) {
        vm.chapter = updated.chapter;
        vm.module = updated.module;
        vm.nextChapterId = updated.nextChapterId;
      }
    }

    function markAsRead() {
      CourseService.markChapterRead(vm.chapter.id);
      refreshChapter();
    }

    function startTest() {
      if (!vm.chapter.chapterRead) {
        CourseService.markChapterRead(vm.chapter.id);
        refreshChapter();
      }
      vm.testMode = true;
      vm.currentQuestionIdx = 0;
      vm.selectedOption = null;
      vm.answerSubmitted = false;
      vm.correctCount = 0;
      vm.testFinished = false;
      vm.finalScorePct = 0;
    }

    function exitTest() {
      vm.testMode = false;
    }

    function selectOption(idx) {
      if (vm.answerSubmitted) {
        return;
      }
      vm.selectedOption = idx;
    }

    function submitAnswer() {
      if (vm.selectedOption === null || vm.answerSubmitted) {
        return;
      }
      vm.answerSubmitted = true;
      var q = vm.chapter.questions[vm.currentQuestionIdx];
      if (vm.selectedOption === q.correctIndex) {
        vm.correctCount += 1;
      }
    }

    function nextQuestion() {
      if (vm.currentQuestionIdx + 1 < vm.chapter.questions.length) {
        vm.currentQuestionIdx += 1;
        vm.selectedOption = null;
        vm.answerSubmitted = false;
        return;
      }

      var total = vm.chapter.questions.length || 1;
      vm.finalScorePct = Math.round((vm.correctCount / total) * 100);
      vm.testFinished = true;
      CourseService.completeChapterTest(vm.chapter.id, vm.finalScorePct);
      refreshChapter();
    }

    function goToNextChapter() {
      if (vm.nextChapterId) {
        $location.path('/chapter/' + vm.nextChapterId);
      } else {
        $location.path('/dashboard');
      }
    }

    function backToCourse() {
      $location.path('/dashboard');
    }
  }
})();
