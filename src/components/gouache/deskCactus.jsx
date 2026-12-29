'use client'
import React from 'react'
import Drawing from './drawing'
import { byId } from '../doodles/doodles'
import { say } from '../doodles/collection'

// One of the two cacti on the opening desk. They keep moving, unlike the
// doodles hidden elsewhere; clicked or tapped, they speak like all of them.
const DeskCactus = ({ id, className = '' }) => (
  <div className={`desk-cactus ${className}`}>
    <button type="button" data-doodle={id} data-sound="say" aria-label={byId[id].name} onClick={(e) => say(id, e.currentTarget, e.detail === 0)}>
      <Drawing name={id} />
    </button>
  </div>
)

export default DeskCactus
