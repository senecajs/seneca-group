/* Copyright (c) 2018-2026 voxgig and other contributors, MIT License */
'use strict'

const { test } = require('node:test')
const Assert = require('node:assert/strict')

const SenecaMsgTest = require('seneca-msg-test')
const PluginValidator = require('seneca-plugin-validator')
const Seneca = require('seneca')
const Plugin = require('..')

test('validate', PluginValidator(Plugin, module))

test('member-kinds', (t, fin) => {
  seneca_instance(fin).act('role:member,get:kinds', function(err, out) {
    Assert.equal(err, null)
    Assert.deepEqual(out, {
      kinds: {
        grpown: { p: 'sys/user', c: 'sys/group' },
        usrgrp: { p: 'sys/group', c: 'sys/user' }
      }
    })
    fin()
  })
})

const msgtest_instance = seneca_instance()

test('group-msgs', SenecaMsgTest(msgtest_instance, require('./msg-spec.js')))

test('final', () => {
  const stats = msgtest_instance.stats()
  console.log(stats)
  Assert.ok(0 < stats.act.calls)
  Assert.equal(stats.act.fails, 0)
})

test('kinds-option', async () => {
  const si = seneca_instance(null, null, {
    kinds: { usrgrp: { c: 'custom/user' }, other: { p: 'foo', c: 'bar' } }
  })
  const out = await si.post('role:member,get:kinds')

  // Kinds can be added and changed.
  Assert.deepEqual(out.kinds, {
    grpown: { p: 'sys/user', c: 'sys/group' },
    usrgrp: { p: 'sys/group', c: 'custom/user' },
    other: { p: 'foo', c: 'bar' }
  })
})

test('add-group', async () => {
  const si = seneca_instance()

  const { group } = await si.post('role:group,make:group', {
    owner_id: 'o0',
    group: { name: 'Group Zero', code: 'staff', tags: ['t0', 't1'] }
  })

  let out = await si.post('role:group,add:group', {
    id: group.id,
    owner_id: 'o1'
  })
  Assert.deepEqual(out, { added: true, id: group.id, owner_id: 'o1' })

  // The code and tags of the group are copied to the new membership.
  out = await si.post('role:member,list:all', { kind: 'grpown' })
  Assert.deepEqual(
    out.items.map(({ p, c, k, d, t }) => ({ p, c, k, d, t })),
    ['o0', 'o1'].map(p => ({
      p,
      c: group.id,
      k: 'grpown',
      d: 'staff',
      t: ['t0', 't1']
    }))
  )

  out = await si.post('role:group,list:group,owner_id:o1,code:staff')
  Assert.deepEqual(
    out.items.map(x => x.name),
    ['Group Zero']
  )

  // Not added again.
  out = await si.post('role:group,add:group', {
    id: group.id,
    owner_id: 'o1'
  })
  Assert.equal(out.added, false)

  // Unknown groups are not added.
  out = await si.post('role:group,add:group,id:not-a-group,owner_id:o1')
  Assert.equal(out.added, false)

  out = await si.post('role:member,list:all', { kind: 'grpown' })
  Assert.equal(out.items.length, 2)

  // A store can give null for the fields that a group does not have.
  const bare = await si
    .entity('sys/group')
    .data$({ name: 'Bare', code: null, tags: null })
    .save$()
  out = await si.post('role:group,add:group', { id: bare.id, owner_id: 'o1' })
  Assert.equal(out.added, true)
})

test('amend-group', async () => {
  const si = seneca_instance()

  const { group } = await si.post('role:group,make:group', {
    owner_id: 'o0',
    group: { name: 'Group Zero', code: 'staff', tags: ['t0'] }
  })
  await si.post('role:group,add:group', { id: group.id, owner_id: 'o1' })

  let out = await si.post('role:group,amend:group', {
    id: group.id,
    group: { name: 'Zero', code: 'not-changed', tags: ['t1', 't2'] }
  })
  Assert.equal(out.group.name, 'Zero')
  Assert.equal(out.group.code, 'staff')
  Assert.deepEqual(out.group.tags, ['t1', 't2'])

  // The tags of the memberships follow the group.
  out = await si.post('role:member,list:all', { kind: 'grpown' })
  Assert.deepEqual(
    out.items.map(({ p, t }) => ({ p, t })),
    [
      { p: 'o0', t: ['t1', 't2'] },
      { p: 'o1', t: ['t1', 't2'] }
    ]
  )

  out = await si.post('role:group,amend:group,id:not-a-group', { group: {} })
  Assert.equal(out.group, null)

  // No group can be identified.
  out = await si.post('role:group,amend:group', { group: {} })
  Assert.equal(out.group, null)
})

test('user-group-owner', async () => {
  const si = seneca_instance()

  const { group } = await si.post('role:group,make:group', {
    owner_id: 'o0',
    group: { name: 'Group Zero', code: 'staff' }
  })
  await si.post('role:group,add:user', { user_id: 'u0', group_id: group.id })

  let out = await si.post(
    'role:group,is:user-group-owner,user_id:u0,owner_id:o0,owner_code:staff'
  )
  Assert.equal(out.member.c, 'u0')
  Assert.equal(out.group_id, group.id)

  out = await si.post('role:group,is:user-group-owner,user_id:u0', {
    group_id: group.id
  })
  Assert.equal(out.member.c, 'u0')

  out = await si.post(
    'role:group,is:user-group-owner,user_id:u1,owner_id:o0,owner_code:staff'
  )
  Assert.equal(out.member, undefined)
})

// Each message parameter rule. Seneca checks them without any other plugin.
test('rules', async () => {
  const si = seneca_instance().quiet()
  await si.ready()

  const good = {
    string: ['x9'],
    strings: [[], ['x9'], ['x9', 'y9']],
    boolean: [true, false],
    make: [
      { name: 'x9', code: 'x9' },
      { name: 'x9', code: 'x9', tags: ['x9'], other: 1 }
    ],
    amend: [{}, { name: 'x9' }, { tags: ['x9'] }, { other: 1 }]
  }

  const bad = {
    string: [1, true, null, '', {}, []],
    strings: ['x9', null, {}, [1], [''], ['x9', null]],
    boolean: ['true', 1, null, {}],
    make: [
      'x9',
      null,
      {},
      { name: 'x9' },
      { code: 'x9' },
      { name: 1, code: 'x9' },
      { name: 'x9', code: '' },
      { name: 'x9', code: 'x9', tags: 'x9' },
      { name: 'x9', code: 'x9', tags: [1] }
    ],
    amend: ['x9', null, { name: 1 }, { name: null }, { tags: [1] }]
  }

  const specs = {
    'make:group': {
      required: { owner_id: 'string', group: 'make' },
      optional: { unique: 'boolean' }
    },
    'amend:group': {
      required: { group: 'amend' },
      optional: { id: 'string', owner_id: 'string', code: 'string' }
    },
    'get:group': {
      required: {},
      optional: { id: 'string', owner_id: 'string', code: 'string' }
    },
    'add:group': {
      required: { id: 'string', owner_id: 'string' },
      optional: { code: 'string', tags: 'strings' }
    },
    'remove:group': {
      required: { id: 'string', owner_id: 'string' },
      optional: {}
    },
    'list:group': {
      required: { owner_id: 'string' },
      optional: { code: 'string' }
    },
    'list:group-owner': {
      required: { id: 'string' },
      optional: { as: 'string' }
    },
    'add:user': {
      required: { user_id: 'string', group_id: 'string' },
      optional: { code: 'string', tags: 'strings' }
    },
    'remove:user': {
      required: { user_id: 'string', group_id: 'string' },
      optional: { code: 'string' }
    },
    'list:user': {
      required: { group_id: 'string' },
      optional: { code: 'string' }
    },
    'list:user-group': {
      required: { user_id: 'string' },
      optional: { owner_id: 'string', owner_code: 'string', code: 'string' }
    },
    'is:user-group-owner': {
      required: { user_id: 'string' },
      optional: {
        owner_id: 'string',
        owner_code: 'string',
        group_id: 'string',
        group_code: 'string'
      }
    }
  }

  // Every message of the plugin is here.
  Assert.equal(si.list('role:group').length, Object.keys(specs).length)

  async function valid(pattern, msg) {
    await si.post('role:group,' + pattern, copy(msg))
  }

  async function invalid(pattern, msg, param) {
    const desc = pattern + ' ' + JSON.stringify(msg)
    await Assert.rejects(
      si.post('role:group,' + pattern, copy(msg)),
      err => {
        Assert.equal(err.code, 'act_invalid_msg', desc)
        Assert.match(err.details.pattern, /role:group/, desc)
        for (const { path } of err.details.props) {
          Assert.equal(path.split('.')[0], param, desc)
        }
        return true
      },
      desc
    )
  }

  for (const [pattern, { required, optional }] of Object.entries(specs)) {
    const base = {}
    for (const [param, type] of Object.entries(required)) {
      base[param] = good[type][0]
    }
    await valid(pattern, base)

    // Parameters without a rule are allowed.
    await valid(pattern, { ...base, other: { x: 1 } })

    for (const param of Object.keys(required)) {
      const { [param]: _, ...msg } = base
      await invalid(pattern, msg, param)
      await invalid(pattern, { ...base, [param]: undefined }, param)
    }

    // An undefined parameter is the same as a missing one.
    for (const param of Object.keys(optional)) {
      await valid(pattern, { ...base, [param]: undefined })
    }

    for (const [param, type] of Object.entries({ ...required, ...optional })) {
      if ('as' !== param) {
        for (const value of good[type]) {
          await valid(pattern, { ...base, [param]: value })
        }
      }
      for (const value of bad[type]) {
        await invalid(pattern, { ...base, [param]: value }, param)
      }
    }
  }

  await valid('list:group-owner', { id: 'x9', as: 'parent-id' })
})

// The actions change the group that they are given.
function copy(msg) {
  return 'object' === typeof msg.group && msg.group
    ? { ...msg, group: { ...msg.group } }
    : msg
}

function seneca_instance(fin, testmode, options) {
  return Seneca()
    .test(fin, testmode)
    .use('@seneca/entity')
    .use('seneca-member')
    .use(Plugin, options)
}
