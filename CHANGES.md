# Changes

## 0.10.0 2026-12-25

First entry of this change log. Earlier versions are on npm and in the git
history.

* Seneca 4: the peer dependency is `seneca` `^4.0.0`. Seneca 3 users stay
  on `seneca-group@0.9`. Version 0.9 cannot start on Seneca 4, because it
  uses `seneca.util.Joi`, which Seneca 4 removed.
* Node.js 24 or later (`engines.node` `>=24`, was `>=8`).
* `seneca-member` `^2.0.0` and `@seneca/entity` `^29.0.0` are peer
  dependencies. The plugin always needed both, but did not declare them.
  Load them before this plugin, by their full names.
* Do not load `seneca-promisify` any more: Seneca 4 has promises built in.
* Breaking: messages are always validated, by Seneca 4 itself. In 0.9, the
  rules had an effect only if the application also loaded `seneca-joi`. Now a
  message with an invalid parameter fails with `act_invalid_msg` without any
  other plugin. The rules are the same as before, with the two exceptions
  below. Identifiers and codes are strings, so numbers, `null` and the empty
  string are refused. The required parameters are:
  * `make:group`: `owner_id` and `group`, with the strings `name` and `code`.
  * `amend:group`: `group`.
  * `add:group` and `remove:group`: `id` and `owner_id`.
  * `list:group`: `owner_id`.
  * `list:group-owner`: `id`.
  * `add:user` and `remove:user`: `user_id` and `group_id`.
  * `list:user`: `group_id`.
  * `list:user-group`: `user_id`.
  * `is:user-group-owner`: `user_id`.

  The messages to `seneca-member` are validated too. To turn message
  validation off in an application, use the Seneca option
  `valid: { message: false }`.
* Breaking: `is:user-group-owner` has rules: `user_id` is a required string,
  and `owner_id`, `owner_code`, `group_id` and `group_code` are optional
  strings. In 0.9 these rules were set on `list:user-group` by mistake, in
  place of its own. `list:user-group` checks `user_id`, `owner_id`,
  `owner_code` and `code`.
* `unique` of `make:group` must be a boolean. The strings `'true'` and
  `'false'` are refused. Joi accepted them, and then both meant true.
* The text of a validation error is that of Seneca 4. Test `err.code`
  (`act_invalid_msg`), and read `err.details.props` for the parameters that
  were refused.
* An option that the plugin does not have stops it with
  `invalid_plugin_option`. The `kinds` option accepts more kinds, as before,
  and each kind is an object with the strings `p` and `c` and nothing else.
* `defaults` is now a function of `{ valid }`, the Seneca 4 form. Code that
  read `require('seneca-group').defaults` as an object must read the options
  of the loaded plugin instead.
* Fix: `add:group` copies the code and the tags of the group to the new
  membership, so `list:group` with a `code` finds the group for each of its
  owners. Before, they were always empty.
* Fix: `add:group` for a group that does not exist adds nothing and replies
  with `added: false`. Before, it stored a membership for the unknown group.
* Fix: `amend:group` with `tags` changes the tags of the memberships of the
  group. Before, it stored them in a field that `seneca-member` does not
  read.
* The dependency `optioner` is removed. It was not used.
* README: install line and quick example for Seneca 4.
* Tests run on the Node.js test runner (`node:test`) with
  `node:assert/strict`. `@hapi/lab` and `@hapi/code` are removed. The 4
  tests are the same, 5 new ones check every validation rule, the `kinds`
  option, the fixes and `is:user-group-owner`, and `npm test` still fails
  below 90% line coverage. The repository has an `.nvmrc` that selects
  Node.js 24.
* `repository`, `bugs` and `homepage` point to `senecajs/seneca-group`, and
  `publishConfig` sets public access. `package-lock.json`, the Travis CI
  file, the `coveralls` script and the committed coverage report are removed.
