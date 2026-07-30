<script setup>
defineProps({
  title: {
    type: String,
    default: ''
  },

  columns: {
    type: Array,
    required: true
  },

  rows: {
    type: Array,
    default: () => []
  },

  selectedCommand: {
    type: String,
    default: ''
  }
})

defineEmits(['command-select'])
</script>

<template>
  <section class="study-table">
    <h2 v-if="title">
      {{ title }}
    </h2>

    <div class="study-table__frame">
      <table>
        <thead>
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
            >
              {{ column.label }}
            </th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(row, rowIndex) in rows"
            :key="rowIndex"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              :data-label="column.label"
            >
              <button
                v-if="column.mono && row.command"
                class="study-table__command"
                type="button"
                :class="{
                  'study-table__command--selected':
                    selectedCommand === row.command
                }"
                @click="$emit('command-select', row)"
              >
                {{ row[column.key] }}
              </button>

              <code v-else-if="column.mono">
                {{ row[column.key] }}
              </code>

              <span v-else>
                {{ row[column.key] }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.study-table {
  padding: 30px 0 4px;
}

.study-table h2 {
  margin: 0 0 16px;
  color: #f7f8fb;
  font-size: 24px;
}

.study-table__frame {
  overflow-x: auto;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.025);
}

table {
  width: 100%;
  min-width: 620px;
  border-collapse: collapse;
}

th,
td {
  padding: 15px 16px;
  text-align: left;
  vertical-align: top;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

th {
  color: #f7f8fb;
  background: rgba(132, 217, 255, 0.08);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

td {
  color: #aeb6c2;
  font-size: 14px;
  line-height: 1.55;
}

tr:last-child td {
  border-bottom: 0;
}

code,
.study-table__command {
  display: inline-flex;
  padding: 4px 7px;
  border: 1px solid rgba(97, 211, 148, 0.18);
  border-radius: 6px;
  color: #baf4d1;
  background: rgba(97, 211, 148, 0.08);
  font-family: "Cascadia Code", Consolas, monospace;
  font-size: 13px;
}

.study-table__command {
  cursor: pointer;
  text-align: left;
  transition:
    border-color 180ms ease,
    background-color 180ms ease,
    transform 180ms ease;
}

.study-table__command:hover,
.study-table__command--selected {
  border-color: rgba(132, 217, 255, 0.45);
  color: #d7f7ff;
  background: rgba(132, 217, 255, 0.12);
}

.study-table__command:hover {
  transform: translateY(-1px);
}

@media (max-width: 680px) {
  .study-table {
    padding-top: 24px;
  }

  .study-table h2 {
    margin-bottom: 12px;
    font-size: 21px;
  }

  .study-table__frame {
    overflow: visible;
    border-radius: 8px;
    background: transparent;
  }

  table {
    min-width: 0;
  }

  thead {
    display: none;
  }

  tbody {
    display: grid;
    gap: 10px;
  }

  tr {
    display: grid;
    gap: 10px;
    padding: 12px;
    border: 1px solid rgba(255, 255, 255, 0.09);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.025);
  }

  td {
    display: grid;
    grid-template-columns: minmax(88px, 0.42fr) minmax(0, 1fr);
    gap: 10px;
    padding: 0;
    border-bottom: 0;
    font-size: 13px;
  }

  td::before {
    content: attr(data-label);
    color: #747c87;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  code,
  .study-table__command {
    width: fit-content;
    max-width: 100%;
    overflow-wrap: anywhere;
    white-space: normal;
  }
}

@media (max-width: 420px) {
  td {
    grid-template-columns: 1fr;
    gap: 5px;
  }
}
</style>
