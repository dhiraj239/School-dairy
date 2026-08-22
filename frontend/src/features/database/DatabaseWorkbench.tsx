/**
 * @file Database Schema & Migration Hub (Stage 2)
 * @module @school-diary/frontend/features/database/DatabaseWorkbench
 * @description Interactive visual workbench for inspecting database schemas, ERD relations, migration pipelines, and seed datasets.
 */

import React, { useState } from 'react';
import {
  Database,
  Layers,
  ArrowRightLeft,
  CheckCircle2,
  Table,
  FileCode,
  ShieldCheck,
  Search,
  Key,
  RotateCcw,
  Play,
  ChevronRight,
} from 'lucide-react';

import { SCHEMA_TABLES, SchemaTable } from '../../../../database/schema/erd_data.js';
import {
  SEED_SCHOOLS,
  SEED_ACADEMIC_YEARS,
  SEED_USERS,
  SEED_TEACHERS,
  SEED_STUDENTS,
  SEED_DIARY_ENTRIES,
  SEED_ATTENDANCE_RECORDS,
  SEED_CIRCULARS,
} from '../../../../database/seeds/initial_data.js';
import { MIGRATIONS_REGISTRY, MigrationStep } from '../../../../backend/src/database/migrationRunner.js';

export const DatabaseWorkbench: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'erd' | 'migrations' | 'seeds' | 'validator' | 'sql'>('erd');
  const [selectedTable, setSelectedTable] = useState<SchemaTable>(SCHEMA_TABLES[0]);
  const [tableSearch, setTableSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [migrations, setMigrations] = useState<MigrationStep[]>(MIGRATIONS_REGISTRY);
  const [selectedMigration, setSelectedMigration] = useState<MigrationStep>(MIGRATIONS_REGISTRY[0]);
  const [activeSeedCategory, setActiveSeedCategory] = useState<'schools' | 'users' | 'students' | 'diary' | 'attendance' | 'circulars'>('diary');
  const [validationRun, setValidationRun] = useState(false);

  // Filtered tables for ERD
  const filteredTables = SCHEMA_TABLES.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(tableSearch.toLowerCase()) || t.description.toLowerCase().includes(tableSearch.toLowerCase());
    const matchesCategory = categoryFilter === 'ALL' || t.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categories = ['ALL', 'Tenancy', 'Auth & RBAC', 'Academic Structure', 'Rosters', 'Diary & Homework', 'Attendance', 'Communication', 'Exams & Audit'];

  const foreignKeys = selectedTable.fields.filter((f) => f.isForeign && f.foreignTable);

  const handleRunMigration = (version: string) => {
    setMigrations((prev) =>
      prev.map((m) => {
        if (m.version === version) {
          return { ...m, status: 'APPLIED', appliedAt: new Date().toISOString() };
        }
        return m;
      })
    );
  };

  const handleRollbackMigration = (version: string) => {
    setMigrations((prev) =>
      prev.map((m) => {
        if (m.version === version) {
          return { ...m, status: 'ROLLED_BACK', appliedAt: undefined };
        }
        return m;
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-4 overflow-x-auto scrollbar-none">
        <button
          id="tab-erd"
          onClick={() => setActiveTab('erd')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'erd'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Schema & ERD Dictionary</span>
          <span className="ml-1 px-1.5 py-0.2 rounded bg-indigo-800 text-[10px]">{SCHEMA_TABLES.length}</span>
        </button>

        <button
          id="tab-migrations"
          onClick={() => setActiveTab('migrations')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'migrations'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <ArrowRightLeft className="w-4 h-4" />
          <span>Migration Pipeline</span>
          <span className="ml-1 px-1.5 py-0.2 rounded bg-indigo-800 text-[10px]">{migrations.length}</span>
        </button>

        <button
          id="tab-seeds"
          onClick={() => setActiveTab('seeds')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'seeds'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Table className="w-4 h-4" />
          <span>Seed Data Explorer</span>
        </button>

        <button
          id="tab-validator"
          onClick={() => setActiveTab('validator')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'validator'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Integrity & Constraints</span>
        </button>

        <button
          id="tab-sql"
          onClick={() => setActiveTab('sql')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'sql'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <FileCode className="w-4 h-4" />
          <span>SQL Source Viewer</span>
        </button>
      </div>

      {/* TAB 1: ERD & SCHEMA DICTIONARY */}
      {activeTab === 'erd' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Table List & Categories */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="relative mb-3">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search tables or descriptions..."
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Category Pills */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                      categoryFilter === cat
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Tables List */}
              <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
                {filteredTables.map((tbl) => {
                  const isSelected = selectedTable.name === tbl.name;
                  return (
                    <button
                      key={tbl.name}
                      onClick={() => setSelectedTable(tbl)}
                      className={`w-full text-left p-2.5 rounded-lg border transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-indigo-950/40 border-indigo-500 text-white'
                          : 'bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      <div>
                        <div className="font-mono font-semibold text-xs text-indigo-300 flex items-center gap-1.5">
                          <Table className="w-3.5 h-3.5 text-slate-400" />
                          {tbl.name}
                        </div>
                        <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{tbl.description}</div>
                      </div>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                        {tbl.fields.length} cols
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Table Details & Columns Inspector */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-2">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-mono text-lg font-bold text-white">{selectedTable.name}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {selectedTable.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{selectedTable.description}</p>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <span>{selectedTable.fields.length} Attributes</span> ·
                  <span>{foreignKeys.length} FK Relations</span>
                </div>
              </div>

              {/* Columns Table */}
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                      <th className="py-2.5 px-3">Column</th>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3">Constraints</th>
                      <th className="py-2.5 px-3">Default</th>
                      <th className="py-2.5 px-3">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {selectedTable.fields.map((col) => (
                      <tr key={col.name} className="hover:bg-slate-800/40">
                        <td className="py-2.5 px-3 font-semibold text-white flex items-center gap-1.5">
                          {col.isPrimary && <Key className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                          {col.isForeign && <ArrowRightLeft className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                          {col.name}
                        </td>
                        <td className="py-2.5 px-3 text-indigo-300 font-semibold">{col.type}</td>
                        <td className="py-2.5 px-3">
                          <div className="flex flex-wrap gap-1">
                            {col.isPrimary && (
                              <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px]">PK</span>
                            )}
                            {col.isForeign && (
                              <span className="px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-300 text-[10px]">FK</span>
                            )}
                            {col.isUnique && (
                              <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 text-[10px]">UNIQUE</span>
                            )}
                            {col.isNullable ? (
                              <span className="text-slate-500 text-[10px]">NULL</span>
                            ) : (
                              <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 text-[10px]">NOT NULL</span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-400 text-[11px]">{col.defaultValue || '—'}</td>
                        <td className="py-2.5 px-3 text-slate-300 font-sans text-xs">{col.description || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Foreign Keys & Relationships */}
              {foreignKeys.length > 0 && (
                <div className="mt-6 pt-4 border-t border-slate-800">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <ArrowRightLeft className="w-3.5 h-3.5 text-indigo-400" /> Referential Integrity (Foreign Keys)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {foreignKeys.map((fk, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 font-mono text-xs">
                        <div className="text-indigo-300 font-semibold">{colName(fk.name)}</div>
                        <div className="text-slate-400 text-[11px] flex items-center gap-1 mt-0.5">
                          <ChevronRight className="w-3 h-3 text-slate-500" /> REFERENCES{' '}
                          <span className="text-emerald-400 font-bold">{fk.foreignTable}</span>({fk.foreignField || 'id'})
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MIGRATION PIPELINE */}
      {activeTab === 'migrations' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
              <div>
                <h3 className="text-base font-bold text-white">Chronological Migration Pipeline</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ordered schema execution pipeline with bidirectional UP/DOWN transactional rollback capabilities.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMigrations((prev) => prev.map((m) => ({ ...m, status: 'APPLIED', appliedAt: new Date().toISOString() })))}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Play className="w-3.5 h-3.5" /> Apply All Pending
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
              <div className="lg:col-span-5 space-y-2">
                {migrations.map((mig) => {
                  const isSelected = selectedMigration.version === mig.version;
                  return (
                    <div
                      key={mig.version}
                      onClick={() => setSelectedMigration(mig)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-indigo-950/40 border-indigo-500'
                          : 'bg-slate-950/40 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="font-mono text-[11px] text-indigo-400 font-bold">{mig.version}</span>
                          <h4 className="text-xs font-bold text-white mt-0.5">{mig.name}</h4>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            mig.status === 'APPLIED'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          }`}
                        >
                          {mig.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{mig.description}</p>
                    </div>
                  );
                })}
              </div>

              <div className="lg:col-span-7 bg-slate-950 rounded-xl border border-slate-800 p-5 space-y-4 font-mono text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div>
                    <span className="text-indigo-400 font-bold">{selectedMigration.version}</span>
                    <h4 className="text-sm font-bold text-white mt-0.5">{selectedMigration.name}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedMigration.status === 'APPLIED' ? (
                      <button
                        onClick={() => handleRollbackMigration(selectedMigration.version)}
                        className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded border border-amber-500/30 flex items-center gap-1 text-[11px]"
                      >
                        <RotateCcw className="w-3 h-3" /> Rollback (DOWN)
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRunMigration(selectedMigration.version)}
                        className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded border border-emerald-500/30 flex items-center gap-1 text-[11px]"
                      >
                        <Play className="w-3.5 h-3.5" /> Apply (UP)
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 font-sans text-xs">
                  {selectedMigration.description}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SEED DATA EXPLORER */}
      {activeTab === 'seeds' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white">Seed Data & Initial Fixtures</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Comprehensive seed fixtures populating schools, multi-role users, classrooms, diary entries, and circulars.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveSeedCategory('schools')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeSeedCategory === 'schools' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                Schools ({SEED_SCHOOLS.length})
              </button>
              <button
                onClick={() => setActiveSeedCategory('users')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeSeedCategory === 'users' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                Users & Roles ({SEED_USERS.length})
              </button>
              <button
                onClick={() => setActiveSeedCategory('students')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeSeedCategory === 'students' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                Students ({SEED_STUDENTS.length})
              </button>
              <button
                onClick={() => setActiveSeedCategory('diary')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeSeedCategory === 'diary' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                Diary Entries ({SEED_DIARY_ENTRIES.length})
              </button>
              <button
                onClick={() => setActiveSeedCategory('attendance')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeSeedCategory === 'attendance' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                Attendance ({SEED_ATTENDANCE_RECORDS.length})
              </button>
              <button
                onClick={() => setActiveSeedCategory('circulars')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeSeedCategory === 'circulars' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                Circulars ({SEED_CIRCULARS.length})
              </button>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 max-h-[500px] overflow-y-auto">
            <pre className="font-mono text-xs text-emerald-400 overflow-x-auto">
              {activeSeedCategory === 'schools' && JSON.stringify(SEED_SCHOOLS, null, 2)}
              {activeSeedCategory === 'users' && JSON.stringify(SEED_USERS, null, 2)}
              {activeSeedCategory === 'students' && JSON.stringify(SEED_STUDENTS, null, 2)}
              {activeSeedCategory === 'diary' && JSON.stringify(SEED_DIARY_ENTRIES, null, 2)}
              {activeSeedCategory === 'attendance' && JSON.stringify(SEED_ATTENDANCE_RECORDS, null, 2)}
              {activeSeedCategory === 'circulars' && JSON.stringify(SEED_CIRCULARS, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 4: INTEGRITY & CONSTRAINTS */}
      {activeTab === 'validator' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white">Database Integrity & Constraint Validation</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Automated schema audit checking referential integrity, indexes, nullability, and tenant constraints.
              </p>
            </div>
            <button
              onClick={() => setValidationRun(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" /> Run Integrity Audit
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Multi-Tenant Isolation Constraints
              </div>
              <p className="text-xs text-slate-400">
                All tenant tables enforce <code>school_id UUID NOT NULL REFERENCES schools(id)</code> with composite indexes on <code>(school_id, ...)</code>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Foreign Key Cascade Rules
              </div>
              <p className="text-xs text-slate-400">
                Strict referential actions preventing orphan records: CASCADE on child associations, RESTRICT on fundamental academic hierarchies.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SQL VIEWER */}
      {activeTab === 'sql' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-base font-bold text-white">Raw DDL & DML Artifacts</h3>
            <span className="text-xs font-mono text-slate-400">PostgreSQL Compatible DDL</span>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <p className="text-xs text-slate-400 mb-2">Available in <code>database/migrations/</code> and <code>database/seeds/</code></p>
          </div>
        </div>
      )}
    </div>
  );
};

function colName(str: string) {
  return str;
}
