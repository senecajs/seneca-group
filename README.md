# seneca-group
[Seneca](https://senecajs.org) plugin for user and group membership.

[![Npm][BadgeNpm]][Npm]
[![Build][BadgeBuild]][Build]


## Install

```sh
npm install seneca@^4 @seneca/entity seneca-member seneca-group
```

Version 0.10 needs Seneca 4 and Node.js 24 or later. It stores the groups
with the [@seneca/entity](https://www.npmjs.com/package/@seneca/entity)
plugin (version 29 or later), and their owners and users with the messages
of the [seneca-member](https://www.npmjs.com/package/seneca-member) plugin
(version 2). Load both plugins before this one. With Seneca 3, use
`seneca-group@0.9`.


## Quick Example

```js
const Seneca = require('seneca')

async function run() {
  const seneca = Seneca()
    .use('@seneca/entity')
    .use('seneca-member')
    .use('seneca-group')

  await seneca.ready()

  const { group } = await seneca.post('role:group,make:group', {
    owner_id: 'o0',
    group: { name: 'Staff', code: 'staff' }
  })

  await seneca.post('role:group,add:user', {
    group_id: group.id,
    user_id: 'u0'
  })

  const { items } = await seneca.post('role:group,list:user-group', {
    user_id: 'u0'
  })

  console.log(items.map(group => group.name)) // [ 'Staff' ]
}

run()
```

The parameters of each message are validated. A message with a missing or
invalid parameter fails with the error code `act_invalid_msg`, and
`err.details.props` lists the invalid parameters. The rules are listed under
[Action Descriptions](#action-descriptions).



<!--START:action-list-->


## Action Patterns

* [role:group,add:group](#-rolegroupaddgroup-)
* [role:group,add:user](#-rolegroupadduser-)
* [role:group,amend:group](#-rolegroupamendgroup-)
* [role:group,get:group](#-rolegroupgetgroup-)
* [role:group,is:user-group-owner](#-rolegroupisusergroupowner-)
* [role:group,list:group](#-rolegrouplistgroup-)
* [role:group,list:group-owner](#-rolegrouplistgroupowner-)
* [role:group,list:user](#-rolegrouplistuser-)
* [role:group,list:user-group](#-rolegrouplistusergroup-)
* [role:group,make:group](#-rolegroupmakegroup-)
* [role:group,remove:group](#-rolegroupremovegroup-)
* [role:group,remove:user](#-rolegroupremoveuser-)


<!--END:action-list-->

<!--START:action-desc-->


## Action Descriptions

### &laquo; `role:group,add:group` &raquo;

No description provided.



#### Parameters


* __id__ : _string_
* __owner_id__ : _string_
* __code__ : _string_ (optional)
* __tags__ : _array_ (optional)


----------
### &laquo; `role:group,add:user` &raquo;

No description provided.



#### Parameters


* __user_id__ : _string_
* __group_id__ : _string_
* __code__ : _string_ (optional)
* __tags__ : _array_ (optional)


----------
### &laquo; `role:group,amend:group` &raquo;

No description provided.



#### Parameters


* __id__ : _string_ (optional)
* __owner_id__ : _string_ (optional)
* __code__ : _string_ (optional)
* __group__ : _object_


----------
### &laquo; `role:group,get:group` &raquo;

No description provided.



#### Parameters


* __id__ : _string_ (optional)
* __owner_id__ : _string_ (optional)
* __code__ : _string_ (optional)


----------
### &laquo; `role:group,is:user-group-owner` &raquo;

No description provided.



#### Parameters


* __user_id__ : _string_
* __owner_id__ : _string_ (optional)
* __owner_code__ : _string_ (optional)
* __group_id__ : _string_ (optional)
* __group_code__ : _string_ (optional)


----------
### &laquo; `role:group,list:group` &raquo;

No description provided.



#### Parameters


* __owner_id__ : _string_
* __code__ : _string_ (optional)


----------
### &laquo; `role:group,list:group-owner` &raquo;

No description provided.



#### Parameters


* __id__ : _string_
* __as__ : _string_ (optional)


----------
### &laquo; `role:group,list:user` &raquo;

No description provided.



#### Parameters


* __group_id__ : _string_
* __code__ : _string_ (optional)


----------
### &laquo; `role:group,list:user-group` &raquo;

No description provided.



#### Parameters


* __user_id__ : _string_
* __owner_id__ : _string_ (optional)
* __owner_code__ : _string_ (optional)
* __code__ : _string_ (optional)


----------
### &laquo; `role:group,make:group` &raquo;

No description provided.



#### Parameters


* __owner_id__ : _string_
* __group__ : _object_
* __unique__ : _boolean_ (optional)


----------
### &laquo; `role:group,remove:group` &raquo;

No description provided.



#### Parameters


* __id__ : _string_
* __owner_id__ : _string_


----------
### &laquo; `role:group,remove:user` &raquo;

No description provided.



#### Parameters


* __user_id__ : _string_
* __group_id__ : _string_
* __code__ : _string_ (optional)


----------


<!--END:action-desc-->




[BadgeNpm]: https://badge.fury.io/js/seneca-group.svg
[BadgeBuild]: https://github.com/senecajs/seneca-group/actions/workflows/build.yml/badge.svg
[Npm]: https://www.npmjs.com/package/seneca-group
[Build]: https://github.com/senecajs/seneca-group/actions/workflows/build.yml
