(function () {
  'use strict';

  angular
    .module('dsaTutorApp')
    .factory('CourseService', CourseService);

  CourseService.$inject = ['$window', 'DSA_COURSE_DATA', 'AuthService'];

  function CourseService($window, DSA_COURSE_DATA, AuthService) {
    return {
      getCourseTree: getCourseTree,
      getChapter: getChapter,
      markChapterRead: markChapterRead,
      completeChapterTest: completeChapterTest,
      unlockAllChapters: unlockAllChapters,
      resetProgress: resetProgress
    };

    function getStorageKey() {
      var user = AuthService.getUser();
      var username = (user && user.username) ? user.username : 'guest';
      return 'tutorai_progress_' + username.toLowerCase();
    }

    function getOrderedChapterIds() {
      var ids = [];
      DSA_COURSE_DATA.modules.forEach(function (mod) {
        mod.chapters.forEach(function (ch) {
          ids.push(ch.id);
        });
      });
      return ids;
    }

    function loadProgressMap() {
      var raw = $window.localStorage.getItem(getStorageKey());
      var map = {};
      if (raw) {
        try {
          map = JSON.parse(raw) || {};
        } catch (e) {
          map = {};
        }
      }

      // Ensure intro chapter is always unlocked.
      var orderedIds = getOrderedChapterIds();
      if (orderedIds.length > 0) {
        var firstId = orderedIds[0];
        map[firstId] = map[firstId] || {
          isUnlocked: true,
          chapterRead: false,
          testCompleted: false,
          bestScorePct: 0
        };
        map[firstId].isUnlocked = true;
      }

      return map;
    }

    function saveProgressMap(map) {
      $window.localStorage.setItem(getStorageKey(), JSON.stringify(map));
    }

    function computeState(prog) {
      if (!prog || !prog.isUnlocked) {
        return 'Locked';
      }
      if (!prog.chapterRead) {
        return 'In Progress';
      }
      if (!prog.testCompleted) {
        return 'Test Pending';
      }
      return 'Completed';
    }

    function getCourseTree() {
      var progressMap = loadProgressMap();
      var totalWeight = 0;
      var weightedScoreSum = 0;
      var completedChapters = 0;
      var totalChapters = 0;

      var modules = DSA_COURSE_DATA.modules.map(function (mod) {
        var modCompleted = 0;
        var modScoreSum = 0;

        var chapters = mod.chapters.map(function (ch) {
          totalChapters += 1;
          var prog = progressMap[ch.id] || {
            isUnlocked: Boolean(ch.isIntro),
            chapterRead: false,
            testCompleted: false,
            bestScorePct: 0
          };
          var state = computeState(prog);
          if (state === 'Completed') {
            completedChapters += 1;
            modCompleted += 1;
          }
          modScoreSum += (prog.bestScorePct || 0);

          return angular.extend({}, ch, {
            isUnlocked: Boolean(prog.isUnlocked),
            chapterRead: Boolean(prog.chapterRead),
            testCompleted: Boolean(prog.testCompleted),
            bestScorePct: prog.bestScorePct || 0,
            state: state
          });
        });

        var modAvgPct = chapters.length ? Math.round(modScoreSum / chapters.length) : 0;
        totalWeight += mod.weight;
        weightedScoreSum += modAvgPct * mod.weight;

        return angular.extend({}, mod, {
          chapters: chapters,
          completedCount: modCompleted,
          totalCount: chapters.length,
          moduleScorePct: modAvgPct
        });
      });

      var overallSkillPct = totalWeight > 0 ? Math.round(weightedScoreSum / totalWeight) : 0;

      return {
        title: DSA_COURSE_DATA.title,
        subtitle: DSA_COURSE_DATA.subtitle,
        cadenceTip: DSA_COURSE_DATA.cadenceTip,
        overallSkillPct: overallSkillPct,
        completedChapters: completedChapters,
        totalChapters: totalChapters,
        modules: modules
      };
    }

    function getChapter(chapterId) {
      var tree = getCourseTree();
      for (var i = 0; i < tree.modules.length; i++) {
        var mod = tree.modules[i];
        for (var j = 0; j < mod.chapters.length; j++) {
          if (mod.chapters[j].id === chapterId) {
            return {
              chapter: mod.chapters[j],
              module: mod,
              nextChapterId: findNextChapterId(chapterId)
            };
          }
        }
      }
      return null;
    }

    function findNextChapterId(chapterId) {
      var ids = getOrderedChapterIds();
      var idx = ids.indexOf(chapterId);
      if (idx >= 0 && idx + 1 < ids.length) {
        return ids[idx + 1];
      }
      return null;
    }

    function markChapterRead(chapterId) {
      var map = loadProgressMap();
      var entry = map[chapterId] || {
        isUnlocked: true,
        chapterRead: false,
        testCompleted: false,
        bestScorePct: 0
      };
      if (!entry.isUnlocked) {
        return false;
      }
      entry.chapterRead = true;
      map[chapterId] = entry;
      saveProgressMap(map);
      return true;
    }

    function completeChapterTest(chapterId, scorePct) {
      var map = loadProgressMap();
      var entry = map[chapterId] || {
        isUnlocked: true,
        chapterRead: true,
        testCompleted: false,
        bestScorePct: 0
      };
      entry.isUnlocked = true;
      entry.chapterRead = true;
      entry.testCompleted = true;
      entry.bestScorePct = Math.max(entry.bestScorePct || 0, Math.round(scorePct));
      map[chapterId] = entry;

      // Unlock next chapter in sequence.
      var nextId = findNextChapterId(chapterId);
      if (nextId) {
        map[nextId] = map[nextId] || {
          isUnlocked: true,
          chapterRead: false,
          testCompleted: false,
          bestScorePct: 0
        };
        map[nextId].isUnlocked = true;
      }

      saveProgressMap(map);
      return nextId;
    }

    function unlockAllChapters() {
      var map = loadProgressMap();
      getOrderedChapterIds().forEach(function (id) {
        map[id] = map[id] || {
          isUnlocked: true,
          chapterRead: false,
          testCompleted: false,
          bestScorePct: 0
        };
        map[id].isUnlocked = true;
      });
      saveProgressMap(map);
    }

    function resetProgress() {
      $window.localStorage.removeItem(getStorageKey());
    }
  }
})();
