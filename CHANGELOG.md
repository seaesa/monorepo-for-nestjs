# Changelog

## 1.0.0 (2026-12-23)


### ⚠ BREAKING CHANGES

* **api:** a database created by the old migrations must be recreated.

### Features

* create base project NestJS + Next.js + Expo monorepo ([f646c83](https://github.com/seaesa/monorepo-for-nestjs/commit/f646c83895f5f6950b47bd0f9e439e0cc8deb98c))
* **files:** store files in S3-compatible storage by signed links ([14b2ca4](https://github.com/seaesa/monorepo-for-nestjs/commit/14b2ca4ee2d6e78442565874439ff6e1330f34e5))
* **tasks:** add an overview page in a sidebar layout ([62ec14a](https://github.com/seaesa/monorepo-for-nestjs/commit/62ec14a969782118804ee818bb8b0d29b2a73ed9))
* **web:** build the signed-out screens on the blocks.so login card ([4910834](https://github.com/seaesa/monorepo-for-nestjs/commit/4910834f6a5add2521d7a87eade21e82a5d742bc))
* **web:** match the Python base and keep users signed in through outages ([402121b](https://github.com/seaesa/monorepo-for-nestjs/commit/402121b8db5addebd9e7494ac00fff92d8559dfa))


### Bug Fixes

* **client:** stop form errors from overflowing the stack ([f2045be](https://github.com/seaesa/monorepo-for-nestjs/commit/f2045be9d1f622f7719ffea10a4a14aae30b0470))
* **deps:** patch vulnerable packages ([2e022c8](https://github.com/seaesa/monorepo-for-nestjs/commit/2e022c8b79d56203eae61bb6a0418bf4426113ed))
* **repo:** run lint:disable without a pager so pushing from a terminal does not hang ([08937e9](https://github.com/seaesa/monorepo-for-nestjs/commit/08937e95c1382423e17f3fee061c61cfbc8ea07b))


### Refactoring

* **api:** replace the migrations with one initial schema ([d1b9068](https://github.com/seaesa/monorepo-for-nestjs/commit/d1b9068da571c3d8a901c88743b7145ff8889462))
