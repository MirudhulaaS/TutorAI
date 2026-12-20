(function () {
  'use strict';

  angular
    .module('dsaTutorApp')
    .controller('HomeController', HomeController);

  HomeController.$inject = ['$location', '$window', 'DSA_COURSE_DATA', 'AuthService'];

  function HomeController($location, $window, DSA_COURSE_DATA, AuthService) {
    var vm = this;

    vm.course = DSA_COURSE_DATA;
    vm.isAuthenticated = AuthService.isAuthenticated();
    vm.user = AuthService.getUser();
    vm.isEnrolled = Boolean($window.localStorage.getItem('tutorai_enrolled'));

    // Expand Phase 1 by default in the syllabus index
    vm.expandedModules = { 'phase-1': true };
    vm.openFaqIndex = 0;

    vm.milestones = [
      {
        step: '01',
        timeframe: 'Week 1',
        title: 'Algorithmic Foundations',
        summary: 'Master Big-O/Θ/Ω, amortized analysis, auxiliary vs. total space, and standard library traps.'
      },
      {
        step: '02',
        timeframe: 'Weeks 2–3',
        title: 'Linear Patterns & Hashing',
        summary: 'Turn O(n²) loops into O(n) passes with prefix sums, two pointers, sliding windows, and monotonic stacks.'
      },
      {
        step: '03',
        timeframe: 'Weeks 4–5',
        title: 'Search, Sort & Recursion',
        summary: 'Apply sorting trade-offs, binary search on monotonic predicates, and backtracking with pruning.'
      },
      {
        step: '04',
        timeframe: 'Weeks 6–8',
        title: 'Trees, Heaps & Graphs',
        summary: 'Solve hierarchical traversals, top-K/K-way merge, topological sort, Dijkstra, and Union-Find.'
      },
      {
        step: '05',
        timeframe: 'Weeks 9–10+',
        title: 'DP, Greedy & Advanced',
        summary: 'Formulate DP recurrences, prove greedy choices with exchange arguments, and use bitmasks & Tries.'
      }
    ];

    vm.faqs = [
      {
        q: 'Who is TutorAI designed for?',
        a: 'Working software developers (2+ years in industry) who already know their language syntax and OOP, and want to close DSA gaps for system design internals, performance optimization, or technical interviews.'
      },
      {
        q: 'How does sequential chapter unlocking work?',
        a: 'Chapter 1.1 is unlocked from day one. After reading a chapter, click "Mark as Read" and complete the Mastery Check to unlock the next chapter in sequence. You can also toggle "Unlock All (Preview)" inside the Course Index at any time.'
      },
      {
        q: 'Which programming languages are supported?',
        a: 'Concepts and patterns are language-agnostic with idiomatic Python examples and standard-library guidance for Python, Java, C++, Go, and JavaScript/TypeScript.'
      },
      {
        q: 'What is the recommended weekly study cadence?',
        a: '60–90 minutes on weekdays (4–5 focused sessions per week): spend 20 minutes reviewing the pattern and complexity trade-offs, then complete the chapter check and 2–3 targeted problems.'
      },
      {
        q: 'How is my Overall Skill % calculated?',
        a: 'Your Overall Skill % is the weighted average of your best Mastery Check scores across all 5 modules, weighted by module complexity (Foundations: 1, Linear/Search: 2, Trees/Graphs & DP: 3).'
      },
      {
        q: 'How does this align with Coursera DSA specializations?',
        a: 'Each chapter maps directly to core topics from UC San Diego’s Data Structures & Algorithms Specialization, Princeton’s Algorithms Part I & II, and Stanford’s Algorithms Specialization.'
      }
    ];

    vm.toggleModule = toggleModule;
    vm.toggleFaq = toggleFaq;
    vm.enrollNow = enrollNow;
    vm.scrollTo = scrollTo;
    vm.logout = logout;

    function toggleModule(moduleId) {
      vm.expandedModules[moduleId] = !vm.expandedModules[moduleId];
    }

    function toggleFaq(index) {
      vm.openFaqIndex = vm.openFaqIndex === index ? -1 : index;
    }

    function enrollNow() {
      $window.localStorage.setItem('tutorai_enrolled', 'true');
      vm.isEnrolled = true;
      if (AuthService.isAuthenticated()) {
        $location.path('/dashboard');
      } else {
        $location.path('/signup');
      }
    }

    function scrollTo(elementId) {
      var el = $window.document.getElementById(elementId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    function logout() {
      AuthService.logout();
      vm.isAuthenticated = false;
      vm.user = null;
    }
  }
})();
