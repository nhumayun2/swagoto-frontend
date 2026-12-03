import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  ContactMessage,
  CraftItem,
  DashboardSummary,
  ProjectItem,
  ProjectUpsertRequest,
  SiteProfile,
  StoryboardAct,
} from '../../core/models/portfolio.models';
import { AuthService } from '../../core/services/auth.service';
import { PortfolioApiService } from '../../core/services/portfolio-api.service';
import { applyDialogLightDismissFallback } from '../../core/utils/fallback-canvas';

type AdminTab = 'overview' | 'projects' | 'sections' | 'storyboard' | 'inbox' | 'security';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-[#060607] text-[#f2efe9] flex flex-col lg:flex-row">
      <!-- Sidebar -->
      <aside class="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0b0b0d] p-5 flex flex-col justify-between gap-6">
        <div class="space-y-6">
          <div class="flex items-center justify-between">
            <div>
              <div class="flex items-center gap-2 text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#e8a849]">
                <span class="w-2 h-2 rounded-full bg-[#e63946]"></span>
                <span>Studio Admin</span>
              </div>
              <div class="text-base font-extrabold uppercase tracking-wider text-[#f2efe9] mt-1">
                {{ auth.adminUser()?.displayName || 'Swagoto Mahbub' }}
              </div>
            </div>
          </div>

          <nav aria-label="Admin sections" class="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            @for (t of tabs; track t.key) {
              <button
                type="button"
                (click)="activeTab.set(t.key)"
                class="px-3.5 py-2.5 rounded-xl text-left text-xs font-mono-tech uppercase tracking-wider whitespace-nowrap flex items-center justify-between gap-2 transition-colors"
                [class.bg-[#e8a849]]="activeTab() === t.key"
                [class.text-[#060607]]="activeTab() === t.key"
                [class.font-bold]="activeTab() === t.key"
                [class.text-[#c7c2b9]]="activeTab() !== t.key"
                [class.hover:bg-white/5]="activeTab() !== t.key"
              >
                <span>{{ t.label }}</span>
                @if (t.key === 'inbox' && unreadCount() > 0) {
                  <span class="px-2 py-0.5 rounded-full bg-[#e63946] text-white text-[10px]">{{ unreadCount() }}</span>
                }
              </button>
            }
          </nav>
        </div>

        <div class="flex lg:flex-col gap-2 pt-3 border-t border-white/10">
          <a
            routerLink="/"
            class="px-3.5 py-2 rounded-xl border border-white/15 text-xs font-mono-tech uppercase tracking-wider text-center text-[#f2efe9] hover:border-[#e8a849] hover:text-[#e8a849] transition-colors"
          >
            View Live Portfolio &nearr;
          </a>
          <button
            type="button"
            (click)="auth.logout()"
            class="px-3.5 py-2 rounded-xl border border-[#e63946]/40 text-xs font-mono-tech uppercase tracking-wider text-[#e63946] hover:bg-[#e63946] hover:text-white transition-colors"
          >
            Sign Out
          </button>
        </div>
      </aside>

      <!-- Main Workspace -->
      <main class="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full space-y-8 overflow-y-auto">
        @if (toastMsg()) {
          <div class="rounded-xl border border-[#e8a849]/50 bg-[#e8a849]/15 px-4 py-3 text-xs font-mono-tech text-[#f2efe9] flex items-center justify-between" role="status">
            <span>{{ toastMsg() }}</span>
            <button type="button" (click)="toastMsg.set('')" class="text-[#e8a849] font-bold ml-4">&times;</button>
          </div>
        }

        <!-- ==================== TAB 1: OVERVIEW ==================== -->
        @if (activeTab() === 'overview') {
          <section class="space-y-6">
            <div class="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 class="font-display text-3xl sm:text-5xl uppercase text-[#f2efe9]">Studio Overview</h1>
                <p class="text-xs font-mono-tech uppercase tracking-wider text-[#8c8881] mt-1">Real-time database stats &amp; shortcuts</p>
              </div>
              <button type="button" (click)="startNewProject()" class="px-5 py-2.5 rounded-full bg-[#e8a849] text-[#060607] text-xs font-bold uppercase tracking-widest">
                + Add New Film / Project
              </button>
            </div>

            @if (dashboard(); as d) {
              <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div class="p-5 rounded-2xl border border-white/15 bg-[#0b0b0d]">
                  <div class="font-display text-4xl text-[#e8a849]">{{ d.totalProjects }}</div>
                  <div class="text-xs font-mono-tech uppercase text-[#8c8881] mt-1">Total Projects ({{ d.publishedProjects }} Live)</div>
                </div>
                <div class="p-5 rounded-2xl border border-white/15 bg-[#0b0b0d]">
                  <div class="font-display text-4xl text-[#f2efe9]">{{ d.featuredProjects }}</div>
                  <div class="text-xs font-mono-tech uppercase text-[#8c8881] mt-1">Featured Films</div>
                </div>
                <div class="p-5 rounded-2xl border border-white/15 bg-[#0b0b0d]">
                  <div class="font-display text-4xl text-[#e63946]">{{ d.unreadMessages }}</div>
                  <div class="text-xs font-mono-tech uppercase text-[#8c8881] mt-1">Unread Briefs ({{ d.totalMessages }} Total)</div>
                </div>
                <div class="p-5 rounded-2xl border border-white/15 bg-[#0b0b0d]">
                  <div class="font-display text-4xl text-[#f2efe9]">{{ d.storyboardActsCount + d.craftItemsCount }}</div>
                  <div class="text-xs font-mono-tech uppercase text-[#8c8881] mt-1">Storyboard &amp; Craft Entries</div>
                </div>
              </div>

              <div class="rounded-2xl border border-white/15 bg-[#0b0b0d] p-6 space-y-4">
                <div class="flex items-center justify-between">
                  <h2 class="font-mono-tech text-xs uppercase tracking-widest text-[#e8a849]">Recent Client Briefs</h2>
                  <button type="button" (click)="activeTab.set('inbox')" class="text-xs font-mono-tech uppercase text-[#c7c2b9] hover:text-[#f2efe9]">Open Inbox &rarr;</button>
                </div>
                @if (d.recentMessages.length === 0) {
                  <p class="text-sm text-[#8c8881]">No client inquiries yet.</p>
                } @else {
                  <div class="divide-y divide-white/10">
                    @for (m of d.recentMessages; track m.id) {
                      <div class="py-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span class="font-bold text-sm text-[#f2efe9]">{{ m.name }}</span>
                          <span class="text-xs text-[#8c8881] ml-2">{{ m.email }}</span>
                          <div class="text-xs text-[#c7c2b9] mt-0.5">{{ m.projectType }}</div>
                        </div>
                        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech uppercase"
                          [class.bg-[#e63946]]="!m.isRead" [class.text-white]="!m.isRead"
                          [class.bg-white/10]="m.isRead" [class.text-[#8c8881]]="m.isRead">
                          {{ m.isRead ? 'Read' : 'Unread' }}
                        </span>
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </section>
        }

        <!-- ==================== TAB 2: PROJECTS MANAGER ==================== -->
        @if (activeTab() === 'projects') {
          <section class="space-y-6">
            <div class="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 class="font-display text-3xl sm:text-5xl uppercase text-[#f2efe9]">Projects &amp; Films</h1>
                <p class="text-xs font-mono-tech uppercase tracking-wider text-[#8c8881] mt-1">Add, edit, upload stills, reorder or delete works</p>
              </div>
              <button type="button" (click)="startNewProject()" class="px-5 py-2.5 rounded-full bg-[#e8a849] text-[#060607] text-xs font-bold uppercase tracking-widest">
                + Add Project
              </button>
            </div>

            <!-- Search & Category Filter -->
            <div class="flex flex-wrap gap-3">
              <input
                type="search"
                [(ngModel)]="projectSearch"
                placeholder="Search title or summary..."
                class="flex-1 min-w-[220px] rounded-xl bg-[#0b0b0d] border border-white/15 px-4 py-2.5 text-sm text-[#f2efe9] focus:outline-none focus:border-[#e8a849]"
              />
              <select [(ngModel)]="projectFilterCat" class="rounded-xl bg-[#0b0b0d] border border-white/15 px-4 py-2.5 text-sm text-[#f2efe9]">
                <option value="All">All Categories</option>
                <option value="Personal">Personal</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>

            <!-- Editor Form Card (when adding or editing) -->
            @if (editingProject(); as formProj) {
              <form (ngSubmit)="saveProject()" class="rounded-2xl border border-[#e8a849]/50 bg-[#0b0b0d] p-6 space-y-5">
                <div class="flex items-center justify-between border-b border-white/10 pb-3">
                  <h2 class="font-mono-tech text-xs uppercase tracking-widest text-[#e8a849]">
                    {{ editingProjectId() ? 'Editing Project #' + editingProjectId() : 'Create New Project' }}
                  </h2>
                  <button type="button" (click)="editingProject.set(null)" class="text-xs font-mono-tech uppercase text-[#8c8881] hover:text-white">Cancel &times;</button>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Title *</span>
                    <input required type="text" name="pTitle" [(ngModel)]="formProj.title" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Slug (auto if blank)</span>
                    <input type="text" name="pSlug" [(ngModel)]="formProj.slug" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Category</span>
                    <select name="pCat" [(ngModel)]="formProj.category" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white">
                      <option value="Personal">Personal</option>
                      <option value="Commercial">Commercial</option>
                    </select>
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Type Label *</span>
                    <input required type="text" name="pType" [(ngModel)]="formProj.typeLabel" placeholder="3D Animated Short Film" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Release Date *</span>
                    <input required type="text" name="pDate" [(ngModel)]="formProj.releaseDateLabel" placeholder="December 2026" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Location</span>
                    <input type="text" name="pLoc" [(ngModel)]="formProj.location" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">YouTube Video ID</span>
                    <input type="text" name="pYt" [(ngModel)]="formProj.youtubeId" placeholder="e.g. 7VAmExk9AGk" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Sort Order</span>
                    <input type="number" name="pSort" [(ngModel)]="formProj.sortOrder" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Hero Atmosphere</span>
                    <select name="pAtmo" [(ngModel)]="formProj.atmosphereType" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white">
                      <option value="rain">Rain</option>
                      <option value="fog">Fog / Volumetrics</option>
                      <option value="embers">Embers</option>
                      <option value="dust">Studio Dust</option>
                    </select>
                  </label>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">External Link (optional)</span>
                    <input type="url" name="pExt" [(ngModel)]="formProj.externalLink" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">External Link Label</span>
                    <input type="text" name="pExtLbl" [(ngModel)]="formProj.externalLabel" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                </div>

                <label class="block space-y-1">
                  <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Summary *</span>
                  <input required type="text" name="pSum" [(ngModel)]="formProj.summary" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                </label>

                <label class="block space-y-1">
                  <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Director's Notes / Full Description *</span>
                  <textarea required rows="4" name="pDesc" [(ngModel)]="formProj.description" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white"></textarea>
                </label>

                <label class="block space-y-1">
                  <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Tools (comma-separated)</span>
                  <input type="text" name="pTools" [(ngModel)]="projectToolsInput" placeholder="Blender, After Effects, Photoshop" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                </label>

                <!-- Flags -->
                <div class="flex flex-wrap gap-5 pt-1 text-xs font-mono-tech uppercase">
                  <label class="flex items-center gap-2"><input type="checkbox" name="pPub" [(ngModel)]="formProj.isPublished" class="accent-[#e8a849]" /> Published</label>
                  <label class="flex items-center gap-2"><input type="checkbox" name="pFeat" [(ngModel)]="formProj.isFeatured" class="accent-[#e8a849]" /> Featured</label>
                  <label class="flex items-center gap-2"><input type="checkbox" name="pFlag" [(ngModel)]="formProj.isFlagship" class="accent-[#e8a849]" /> Flagship Banner</label>
                  <label class="flex items-center gap-2"><input type="checkbox" name="pHero" [(ngModel)]="formProj.showInHero" class="accent-[#e8a849]" /> Show in Hero</label>
                </div>

                <!-- Images & Direct Upload -->
                <div class="space-y-3 border-t border-white/10 pt-4">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="text-[11px] font-mono-tech uppercase text-[#e8a849]">Project Stills / Gallery</span>
                    <label class="px-3.5 py-1.5 rounded-full border border-white/25 text-xs font-mono-tech uppercase cursor-pointer hover:border-[#e8a849]">
                      Upload Still Image
                      <input type="file" accept=".jpg,.jpeg,.png,.webp,.gif" (change)="uploadProjectStill($event)" class="hidden" />
                    </label>
                  </div>

                  <div class="flex gap-2">
                    <input type="url" [(ngModel)]="newImageUrlInput" name="newImgUrl" placeholder="Or paste image URL (https://...)" class="flex-1 rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                    <button type="button" (click)="addImageUrl()" class="px-4 py-2 rounded-xl border border-white/20 text-xs font-mono-tech uppercase hover:border-[#e8a849]">Add URL</button>
                  </div>

                  <div class="flex flex-wrap gap-3">
                    @for (imgUrl of formProj.images; track $index; let idx = $index) {
                      <div class="relative w-28 h-18 rounded-lg overflow-hidden border border-white/20 bg-black">
                        <img [src]="imgUrl" alt="Project still" class="w-full h-full object-cover" />
                        <button type="button" (click)="removeProjectImage(idx)" aria-label="Remove still" class="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/80 text-white text-xs flex items-center justify-center hover:bg-[#e63946]">&times;</button>
                      </div>
                    }
                  </div>
                </div>

                <div class="flex justify-end gap-3 pt-2">
                  <button type="submit" [disabled]="saving()" class="px-6 py-2.5 rounded-full bg-[#e8a849] text-[#060607] text-xs font-bold uppercase tracking-widest">
                    {{ saving() ? 'Saving...' : 'Save Project' }}
                  </button>
                </div>
              </form>
            }

            <!-- Projects List -->
            <div class="grid grid-cols-1 gap-3">
              @for (p of filteredAdminProjects(); track p.id) {
                <div class="rounded-xl border border-white/15 bg-[#0b0b0d] p-4 flex flex-wrap items-center justify-between gap-4">
                  <div class="flex items-center gap-4 min-w-0">
                    @if (p.images[0]) {
                      <img [src]="p.images[0]" [alt]="p.title" class="w-16 h-11 rounded-lg object-cover border border-white/15 shrink-0" />
                    }
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <h3 class="font-bold text-base text-[#f2efe9] truncate">{{ p.title }}</h3>
                        <span class="px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono-tech uppercase text-[#e8a849]">{{ p.category }}</span>
                        @if (p.isFeatured) { <span class="px-2 py-0.5 rounded bg-[#e8a849]/20 text-[10px] font-mono-tech uppercase text-[#e8a849]">Featured</span> }
                        @if (!p.isPublished) { <span class="px-2 py-0.5 rounded bg-[#e63946]/25 text-[10px] font-mono-tech uppercase text-[#e63946]">Draft</span> }
                      </div>
                      <div class="text-xs text-[#8c8881] truncate mt-0.5">{{ p.typeLabel }} &bull; {{ p.releaseDateLabel }}</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <button type="button" (click)="startEditProject(p)" class="px-3.5 py-1.5 rounded-full border border-white/20 text-xs font-mono-tech uppercase hover:border-[#e8a849] hover:text-[#e8a849]">
                      Edit
                    </button>
                    <button type="button" (click)="askDeleteProject(p)" class="px-3.5 py-1.5 rounded-full border border-[#e63946]/40 text-xs font-mono-tech uppercase text-[#e63946] hover:bg-[#e63946] hover:text-white">
                      Delete
                    </button>
                  </div>
                </div>
              }
            </div>
          </section>
        }

        <!-- ==================== TAB 3: SECTIONS & PROFILE EDITOR ==================== -->
        @if (activeTab() === 'sections' && profileForm()) {
          @if (profileForm(); as prof) {
            <form (ngSubmit)="saveProfile()" class="space-y-8">
              <div class="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 class="font-display text-3xl sm:text-5xl uppercase text-[#f2efe9]">Sections &amp; Profile</h1>
                  <p class="text-xs font-mono-tech uppercase tracking-wider text-[#8c8881] mt-1">Edit Hero, Showreel, Bio, CV, Metrics &amp; Contact section copy</p>
                </div>
                <button type="submit" [disabled]="saving()" class="px-6 py-2.5 rounded-full bg-[#e8a849] text-[#060607] text-xs font-bold uppercase tracking-widest">
                  {{ saving() ? 'Saving...' : 'Save All Sections' }}
                </button>
              </div>

              <!-- Hero & Identity -->
              <div class="rounded-2xl border border-white/15 bg-[#0b0b0d] p-6 space-y-4">
                <h2 class="font-mono-tech text-xs uppercase tracking-widest text-[#e8a849]">/01 Hero &amp; Identity</h2>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Full Name</span>
                    <input required type="text" name="fullName" [(ngModel)]="prof.fullName" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Location</span>
                    <input required type="text" name="location" [(ngModel)]="prof.location" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1 sm:col-span-2">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Role Headline</span>
                    <input required type="text" name="roleHeadline" [(ngModel)]="prof.roleHeadline" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1 sm:col-span-2">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Marquee Items (comma-separated)</span>
                    <input type="text" name="marquee" [(ngModel)]="marqueeInput" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                </div>
              </div>

              <!-- Showreel & Bio -->
              <div class="rounded-2xl border border-white/15 bg-[#0b0b0d] p-6 space-y-4">
                <h2 class="font-mono-tech text-xs uppercase tracking-widest text-[#e8a849]">/02 Showreel &amp; Director Bio</h2>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Showreel Title</span>
                    <input type="text" name="srTitle" [(ngModel)]="prof.showreelTitle" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Year Range</span>
                    <input type="text" name="srYear" [(ngModel)]="prof.showreelYearRange" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">YouTube ID</span>
                    <input type="text" name="srYt" [(ngModel)]="prof.showreelYoutubeId" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                </div>

                <div class="flex flex-wrap items-end gap-3">
                  <label class="flex-1 min-w-[220px] space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Showreel Cover Image URL</span>
                    <input type="text" name="srThumb" [(ngModel)]="prof.showreelThumbnailUrl" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="px-4 py-2 rounded-xl border border-white/25 text-xs font-mono-tech uppercase cursor-pointer hover:border-[#e8a849]">
                    Upload Cover
                    <input type="file" accept=".jpg,.jpeg,.png,.webp" (change)="uploadProfileFile($event, 'showreel')" class="hidden" />
                  </label>
                </div>

                <label class="block space-y-1">
                  <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Bio Heading</span>
                  <input type="text" name="bioHead" [(ngModel)]="prof.bioHeading" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                </label>
                <label class="block space-y-1">
                  <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Bio Paragraph 1</span>
                  <textarea rows="3" name="bio1" [(ngModel)]="prof.bioParagraph1" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white"></textarea>
                </label>
                <label class="block space-y-1">
                  <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Bio Paragraph 2</span>
                  <textarea rows="3" name="bio2" [(ngModel)]="prof.bioParagraph2" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white"></textarea>
                </label>

                <div class="flex flex-wrap items-end gap-3">
                  <label class="flex-1 min-w-[220px] space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">CV PDF URL</span>
                    <input type="text" name="cvUrl" [(ngModel)]="prof.cvUrl" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="px-4 py-2 rounded-xl border border-white/25 text-xs font-mono-tech uppercase cursor-pointer hover:border-[#e8a849]">
                    Upload CV PDF
                    <input type="file" accept=".pdf" (change)="uploadProfileFile($event, 'cv')" class="hidden" />
                  </label>
                </div>
              </div>

              <!-- Festival Metrics -->
              <div class="rounded-2xl border border-white/15 bg-[#0b0b0d] p-6 space-y-4">
                <div class="flex items-center justify-between">
                  <h2 class="font-mono-tech text-xs uppercase tracking-widest text-[#e8a849]">/02 Highlight Metrics</h2>
                  <button type="button" (click)="addMetric()" class="px-3 py-1 rounded-full border border-white/20 text-xs font-mono-tech uppercase">+ Add Metric</button>
                </div>
                <div class="space-y-2">
                  @for (m of prof.metrics; track $index; let mi = $index) {
                    <div class="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                      <input type="text" [name]="'mVal' + mi" [(ngModel)]="m.value" placeholder="550K+" class="rounded-xl bg-[#060607] border border-white/15 px-3 py-2 text-sm text-white" />
                      <input type="text" [name]="'mLbl' + mi" [(ngModel)]="m.label" placeholder="Metric label" class="sm:col-span-2 rounded-xl bg-[#060607] border border-white/15 px-3 py-2 text-sm text-white" />
                      <div class="flex items-center gap-2">
                        <input type="text" [name]="'mCol' + mi" [(ngModel)]="m.accentColor" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3 py-2 text-sm text-white" />
                        <button type="button" (click)="removeMetric(mi)" class="px-2.5 py-2 rounded-xl border border-[#e63946]/40 text-xs text-[#e63946]">&times;</button>
                      </div>
                    </div>
                  }
                </div>
              </div>

              <!-- Contact & Socials -->
              <div class="rounded-2xl border border-white/15 bg-[#0b0b0d] p-6 space-y-4">
                <h2 class="font-mono-tech text-xs uppercase tracking-widest text-[#e8a849]">/07 Booking Slate &amp; Socials</h2>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Booking Heading</span>
                    <input type="text" name="bkHead" [(ngModel)]="prof.bookingHeading" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Contact Email</span>
                    <input type="email" name="cEmail" [(ngModel)]="prof.email" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1 sm:col-span-2">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Booking Subtext</span>
                    <textarea rows="2" name="bkSub" [(ngModel)]="prof.bookingSubtext" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white"></textarea>
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Phone</span>
                    <input type="text" name="cPhone" [(ngModel)]="prof.phone" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">YouTube URL</span>
                    <input type="url" name="sYt" [(ngModel)]="prof.youtubeUrl" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">LinkedIn URL</span>
                    <input type="url" name="sIn" [(ngModel)]="prof.linkedinUrl" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Facebook URL</span>
                    <input type="url" name="sFb" [(ngModel)]="prof.facebookUrl" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                  <label class="block space-y-1 sm:col-span-2">
                    <span class="text-[11px] font-mono-tech uppercase text-[#8c8881]">Discord URL</span>
                    <input type="url" name="sDc" [(ngModel)]="prof.discordUrl" class="w-full rounded-xl bg-[#060607] border border-white/15 px-3.5 py-2 text-sm text-white" />
                  </label>
                </div>
              </div>
            </form>
          }
        }

        <!-- ==================== TAB 4: STORYBOARD & CRAFT EDITOR ==================== -->
        @if (activeTab() === 'storyboard') {
          <section class="space-y-8">
            <div>
              <h1 class="font-display text-3xl sm:text-5xl uppercase text-[#f2efe9]">Storyboard &amp; Craft</h1>
              <p class="text-xs font-mono-tech uppercase tracking-wider text-[#8c8881] mt-1">Edit /05 Storyboard Acts &amp; /06 Director's Craft items</p>
            </div>

            <!-- Storyboard Acts -->
            <div class="rounded-2xl border border-white/15 bg-[#0b0b0d] p-6 space-y-4">
              <h2 class="font-mono-tech text-xs uppercase tracking-widest text-[#e8a849]">/05 Storyboard Acts</h2>
              @for (act of storyboardActs(); track act.id) {
                <div class="rounded-xl border border-white/10 bg-[#060607] p-4 space-y-3">
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input type="text" [(ngModel)]="act.title" placeholder="Act Title" class="rounded-xl bg-[#0b0b0d] border border-white/15 px-3 py-2 text-sm text-white" />
                    <input type="text" [(ngModel)]="act.shortLabel" placeholder="Short Label" class="rounded-xl bg-[#0b0b0d] border border-white/15 px-3 py-2 text-sm text-white" />
                    <input type="text" [(ngModel)]="act.badgeText" placeholder="Badge Text" class="rounded-xl bg-[#0b0b0d] border border-white/15 px-3 py-2 text-sm text-white" />
                  </div>
                  <textarea rows="2" [(ngModel)]="act.description" class="w-full rounded-xl bg-[#0b0b0d] border border-white/15 px-3 py-2 text-sm text-white"></textarea>
                  <div class="flex justify-end">
                    <button type="button" (click)="saveStoryboardAct(act)" class="px-4 py-1.5 rounded-full bg-[#e8a849] text-[#060607] text-xs font-bold uppercase tracking-wider">
                      Save Act {{ act.actNumber }}
                    </button>
                  </div>
                </div>
              }
            </div>

            <!-- Craft Arsenal -->
            <div class="rounded-2xl border border-white/15 bg-[#0b0b0d] p-6 space-y-4">
              <div class="flex items-center justify-between">
                <h2 class="font-mono-tech text-xs uppercase tracking-widest text-[#e8a849]">/06 Director's Craft Arsenal</h2>
                <button type="button" (click)="addNewCraft()" class="px-3.5 py-1.5 rounded-full border border-white/20 text-xs font-mono-tech uppercase hover:border-[#e8a849]">+ Add Craft</button>
              </div>
              @for (c of craftItems(); track c.id) {
                <div class="rounded-xl border border-white/10 bg-[#060607] p-4 space-y-3">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input type="text" [(ngModel)]="c.title" placeholder="Craft Title" class="rounded-xl bg-[#0b0b0d] border border-white/15 px-3 py-2 text-sm text-white" />
                    <input type="text" [(ngModel)]="c.toolsText" placeholder="Tools text" class="rounded-xl bg-[#0b0b0d] border border-white/15 px-3 py-2 text-sm text-white" />
                    <input type="text" [(ngModel)]="c.previewCaption" placeholder="Preview caption" class="rounded-xl bg-[#0b0b0d] border border-white/15 px-3 py-2 text-sm text-white" />
                    <input type="text" [(ngModel)]="c.previewImageUrl" placeholder="Preview image URL" class="rounded-xl bg-[#0b0b0d] border border-white/15 px-3 py-2 text-sm text-white" />
                  </div>
                  <div class="flex justify-end gap-2">
                    <button type="button" (click)="saveCraftItem(c)" class="px-4 py-1.5 rounded-full bg-[#e8a849] text-[#060607] text-xs font-bold uppercase tracking-wider">Save</button>
                    <button type="button" (click)="deleteCraftItem(c)" class="px-4 py-1.5 rounded-full border border-[#e63946]/40 text-xs font-mono-tech uppercase text-[#e63946]">Delete</button>
                  </div>
                </div>
              }
            </div>
          </section>
        }

        <!-- ==================== TAB 5: CLIENT INQUIRIES INBOX ==================== -->
        @if (activeTab() === 'inbox') {
          <section class="space-y-6">
            <div class="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 class="font-display text-3xl sm:text-5xl uppercase text-[#f2efe9]">Client Inbox</h1>
                <p class="text-xs font-mono-tech uppercase tracking-wider text-[#8c8881] mt-1">Production briefs submitted via /api/contact</p>
              </div>
              <div class="flex gap-2">
                <button type="button" (click)="inboxFilter.set('all')" class="px-3.5 py-1.5 rounded-full text-xs font-mono-tech uppercase"
                  [class.bg-[#f2efe9]]="inboxFilter() === 'all'" [class.text-[#060607]]="inboxFilter() === 'all'" [class.border]="inboxFilter() !== 'all'" [class.border-white/20]="inboxFilter() !== 'all'">
                  All [{{ messages().length }}]
                </button>
                <button type="button" (click)="inboxFilter.set('unread')" class="px-3.5 py-1.5 rounded-full text-xs font-mono-tech uppercase"
                  [class.bg-[#e63946]]="inboxFilter() === 'unread'" [class.text-white]="inboxFilter() === 'unread'" [class.border]="inboxFilter() !== 'unread'" [class.border-white/20]="inboxFilter() !== 'unread'">
                  Unread [{{ unreadCount() }}]
                </button>
              </div>
            </div>

            @if (filteredMessages().length === 0) {
              <div class="rounded-2xl border border-white/10 bg-[#0b0b0d] p-8 text-center text-sm text-[#8c8881]">
                No messages matching this filter.
              </div>
            } @else {
              <div class="space-y-3">
                @for (m of filteredMessages(); track m.id) {
                  <article class="rounded-2xl border bg-[#0b0b0d] p-5 space-y-3" [class.border-[#e8a849]/40]="!m.isRead" [class.border-white/10]="m.isRead">
                    <div class="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span class="font-bold text-base text-[#f2efe9]">{{ m.name }}</span>
                        <span class="text-xs font-mono-tech text-[#e8a849] ml-2">{{ m.email }}</span>
                        <div class="text-xs font-mono-tech uppercase text-[#8c8881] mt-0.5">{{ m.projectType }} &bull; {{ m.createdAtUtc | date:'medium' }}</div>
                      </div>
                      <div class="flex items-center gap-2">
                        <a [href]="'mailto:' + m.email + '?subject=Re: ' + m.projectType" class="px-3 py-1 rounded-full border border-white/20 text-xs font-mono-tech uppercase hover:border-[#e8a849]">Reply &nearr;</a>
                        <button type="button" (click)="toggleRead(m)" class="px-3 py-1 rounded-full border border-white/20 text-xs font-mono-tech uppercase hover:border-[#e8a849]">
                          {{ m.isRead ? 'Mark Unread' : 'Mark Read' }}
                        </button>
                        <button type="button" (click)="deleteMessage(m)" class="px-3 py-1 rounded-full border border-[#e63946]/40 text-xs font-mono-tech uppercase text-[#e63946] hover:bg-[#e63946] hover:text-white">
                          Delete
                        </button>
                      </div>
                    </div>
                    <p class="text-sm text-[#d2ccc2] leading-relaxed whitespace-pre-line">{{ m.message }}</p>
                  </article>
                }
              </div>
            }
          </section>
        }

        <!-- ==================== TAB 6: SECURITY & PASSWORD ==================== -->
        @if (activeTab() === 'security') {
          <section class="space-y-6 max-w-xl">
            <div>
              <h1 class="font-display text-3xl sm:text-5xl uppercase text-[#f2efe9]">Security &amp; Password</h1>
              <p class="text-xs font-mono-tech uppercase tracking-wider text-[#8c8881] mt-1">Update admin account credentials</p>
            </div>

            <div class="rounded-2xl border border-white/15 bg-[#0b0b0d] p-5 text-xs font-mono-tech space-y-1 text-[#c7c2b9]">
              <div><strong class="text-white">Username:</strong> {{ auth.adminUser()?.username }}</div>
              <div><strong class="text-white">Email:</strong> {{ auth.adminUser()?.email }}</div>
            </div>

            <form (ngSubmit)="submitChangePassword()" class="rounded-2xl border border-white/15 bg-[#0b0b0d] p-6 space-y-4">
              @if (pwError()) {
                <div class="rounded-xl border border-[#e63946]/50 bg-[#e63946]/10 px-4 py-2.5 text-xs font-mono-tech text-[#f2efe9]" role="alert">{{ pwError() }}</div>
              }
              @if (pwSuccess()) {
                <div class="rounded-xl border border-[#e8a849]/50 bg-[#e8a849]/15 px-4 py-2.5 text-xs font-mono-tech text-[#e8a849]" role="status">{{ pwSuccess() }}</div>
              }

              <label class="block space-y-1.5">
                <span class="text-xs font-mono-tech uppercase text-[#8c8881]">Current Password</span>
                <input required autocomplete="current-password" type="password" name="curPw" [(ngModel)]="pwForm.currentPassword" class="w-full rounded-xl bg-[#060607] border border-white/15 px-4 py-2.5 text-sm text-white" />
              </label>

              <label class="block space-y-1.5">
                <span class="text-xs font-mono-tech uppercase text-[#8c8881]">New Password (min 8 chars)</span>
                <input required minlength="8" autocomplete="new-password" type="password" name="newPw" [(ngModel)]="pwForm.newPassword" class="w-full rounded-xl bg-[#060607] border border-white/15 px-4 py-2.5 text-sm text-white" />
              </label>

              <label class="block space-y-1.5">
                <span class="text-xs font-mono-tech uppercase text-[#8c8881]">Confirm New Password</span>
                <input required minlength="8" autocomplete="new-password" type="password" name="confPw" [(ngModel)]="pwForm.confirmPassword" class="w-full rounded-xl bg-[#060607] border border-white/15 px-4 py-2.5 text-sm text-white" />
              </label>

              <button type="submit" [disabled]="saving()" class="px-6 py-2.5 rounded-full bg-[#e8a849] text-[#060607] text-xs font-bold uppercase tracking-widest">
                {{ saving() ? 'Updating...' : 'Update Password' }}
              </button>
            </form>
          </section>
        }
      </main>
    </div>

    <!-- Native <dialog> Confirmation for Project Delete (Modern Web Guidance) -->
    <dialog #deleteDialog closedby="any" aria-labelledby="del-dialog-title" (close)="onDeleteDialogClose()">
      <div class="p-6 sm:p-7 space-y-4 max-w-md">
        <h1 id="del-dialog-title" class="font-display text-2xl uppercase text-[#f2efe9]">Delete Project?</h1>
        <p class="text-sm text-[#c7c2b9]">
          Are you sure you want to permanently remove <strong>{{ pendingDeleteProject()?.title }}</strong> from the database?
        </p>
        <div class="flex justify-end gap-3 pt-2">
          <form method="dialog">
            <button autofocus type="submit" value="cancel" class="px-4 py-2 rounded-full border border-white/20 text-xs font-mono-tech uppercase text-white">Cancel</button>
          </form>
          <button type="button" (click)="confirmDeleteProject()" class="px-5 py-2 rounded-full bg-[#e63946] text-white text-xs font-mono-tech font-bold uppercase">
            Delete
          </button>
        </div>
      </div>
    </dialog>
  `,
})
export class AdminDashboardComponent implements OnInit, AfterViewInit {
  private readonly api = inject(PortfolioApiService);
  readonly auth = inject(AuthService);

  @ViewChild('deleteDialog') deleteDialog?: ElementRef<HTMLDialogElement>;

  readonly activeTab = signal<AdminTab>('overview');
  readonly toastMsg = signal('');
  readonly saving = signal(false);

  readonly dashboard = signal<DashboardSummary | null>(null);
  readonly projects = signal<ProjectItem[]>([]);
  readonly profileForm = signal<SiteProfile | null>(null);
  readonly storyboardActs = signal<StoryboardAct[]>([]);
  readonly craftItems = signal<CraftItem[]>([]);
  readonly messages = signal<ContactMessage[]>([]);

  projectSearch = '';
  projectFilterCat = 'All';
  marqueeInput = '';
  projectToolsInput = '';
  newImageUrlInput = '';

  readonly editingProjectId = signal<number | null>(null);
  readonly editingProject = signal<ProjectUpsertRequest | null>(null);
  readonly pendingDeleteProject = signal<ProjectItem | null>(null);

  readonly inboxFilter = signal<'all' | 'unread'>('all');

  pwForm = { currentPassword: '', newPassword: '', confirmPassword: '' };
  readonly pwError = signal('');
  readonly pwSuccess = signal('');

  readonly tabs: Array<{ key: AdminTab; label: string }> = [
    { key: 'overview', label: 'Overview' },
    { key: 'projects', label: 'Projects / Films' },
    { key: 'sections', label: 'Sections & Bio' },
    { key: 'storyboard', label: 'Storyboard & Craft' },
    { key: 'inbox', label: 'Client Inbox' },
    { key: 'security', label: 'Change Password' },
  ];

  readonly unreadCount = computed(() => this.messages().filter((m) => !m.isRead).length);

  readonly filteredAdminProjects = computed(() => {
    const q = this.projectSearch.trim().toLowerCase();
    const cat = this.projectFilterCat;
    return this.projects().filter((p) => {
      const catOk = cat === 'All' || p.category === cat;
      const qOk = !q || p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q);
      return catOk && qOk;
    });
  });

  readonly filteredMessages = computed(() => {
    const f = this.inboxFilter();
    return f === 'unread' ? this.messages().filter((m) => !m.isRead) : this.messages();
  });

  ngOnInit(): void {
    this.auth.fetchMe().subscribe({ error: () => {} });
    this.loadAllAdminData();
  }

  ngAfterViewInit(): void {
    if (this.deleteDialog?.nativeElement) {
      applyDialogLightDismissFallback(this.deleteDialog.nativeElement);
    }
  }

  loadAllAdminData(): void {
    this.api.getDashboard().subscribe((d) => this.dashboard.set(d));
    this.api.getAdminProjects().subscribe((list) => this.projects.set(list));
    this.api.getStoryboardActs().subscribe((acts) => this.storyboardActs.set(acts));
    this.api.getCraftItems().subscribe((items) => this.craftItems.set(items));
    this.api.getMessages().subscribe((msgs) => this.messages.set(msgs));
    this.api.getPublicPortfolio().subscribe((pub) => {
      this.profileForm.set(structuredClone(pub.profile));
      this.marqueeInput = pub.profile.marqueeItems.join(', ');
    });
  }

  private flash(msg: string): void {
    this.toastMsg.set(msg);
  }

  // Projects CRUD
  startNewProject(): void {
    this.activeTab.set('projects');
    this.editingProjectId.set(null);
    this.projectToolsInput = 'Blender, After Effects';
    this.editingProject.set({
      title: '',
      slug: '',
      category: 'Personal',
      isFeatured: false,
      isFlagship: false,
      showInHero: false,
      sortOrder: this.projects().length + 1,
      typeLabel: '3D Animation',
      releaseDateLabel: 'December 2026',
      location: 'Dhaka, Bangladesh',
      lensMeta: '35MM ANAMORPHIC • f/1.4 • ISO 800',
      accentHex: '#e8a849',
      accentRgb: '232, 168, 73',
      atmosphereType: 'dust',
      themeKey: 'dhaka',
      summary: '',
      description: '',
      tools: ['Blender'],
      images: [],
      youtubeId: '',
      externalLink: '',
      externalLabel: '',
      isPublished: true,
    });
  }

  startEditProject(p: ProjectItem): void {
    this.editingProjectId.set(p.id);
    this.projectToolsInput = p.tools.join(', ');
    this.editingProject.set({
      title: p.title,
      slug: p.slug,
      category: p.category,
      isFeatured: p.isFeatured,
      isFlagship: p.isFlagship,
      showInHero: p.showInHero,
      sortOrder: p.sortOrder,
      typeLabel: p.typeLabel,
      releaseDateLabel: p.releaseDateLabel,
      location: p.location,
      lensMeta: p.lensMeta,
      accentHex: p.accentHex,
      accentRgb: p.accentRgb,
      atmosphereType: p.atmosphereType,
      themeKey: p.themeKey,
      summary: p.summary,
      description: p.description,
      tools: [...p.tools],
      images: [...p.images],
      youtubeId: p.youtubeId || '',
      externalLink: p.externalLink || '',
      externalLabel: p.externalLabel || '',
      isPublished: p.isPublished,
    });
  }

  addImageUrl(): void {
    const url = this.newImageUrlInput.trim();
    const proj = this.editingProject();
    if (url && proj) {
      proj.images.push(url);
      this.newImageUrlInput = '';
    }
  }

  removeProjectImage(idx: number): void {
    this.editingProject()?.images.splice(idx, 1);
  }

  uploadProjectStill(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.api.uploadMedia(file).subscribe({
      next: (res) => {
        this.editingProject()?.images.push(res.url);
        this.flash('Still uploaded successfully.');
      },
      error: (err) => this.flash(err?.error?.message || 'Upload failed.'),
    });
  }

  saveProject(): void {
    const req = this.editingProject();
    if (!req) return;
    req.tools = this.projectToolsInput.split(',').map((s) => s.trim()).filter(Boolean);
    this.saving.set(true);

    const id = this.editingProjectId();
    const call = id ? this.api.updateProject(id, req) : this.api.createProject(req);
    call.subscribe({
      next: () => {
        this.saving.set(false);
        this.editingProject.set(null);
        this.loadAllAdminData();
        this.flash(id ? 'Project updated.' : 'Project added to portfolio.');
      },
      error: (err) => {
        this.saving.set(false);
        this.flash(err?.error?.message || 'Could not save project.');
      },
    });
  }

  askDeleteProject(p: ProjectItem): void {
    this.pendingDeleteProject.set(p);
    this.deleteDialog?.nativeElement.showModal();
  }

  confirmDeleteProject(): void {
    const p = this.pendingDeleteProject();
    if (!p) return;
    this.api.deleteProject(p.id).subscribe({
      next: () => {
        this.deleteDialog?.nativeElement.close();
        this.loadAllAdminData();
        this.flash(`Deleted "${p.title}".`);
      },
    });
  }

  onDeleteDialogClose(): void {
    if (this.deleteDialog?.nativeElement) {
      this.deleteDialog.nativeElement.returnValue = '';
    }
  }

  // Profile & Sections
  uploadProfileFile(event: Event, target: 'showreel' | 'cv'): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    const prof = this.profileForm();
    if (!file || !prof) return;
    this.api.uploadMedia(file).subscribe({
      next: (res) => {
        if (target === 'showreel') prof.showreelThumbnailUrl = res.url;
        else prof.cvUrl = res.url;
        this.flash('File uploaded. Click Save All Sections to publish.');
      },
      error: (err) => this.flash(err?.error?.message || 'Upload failed.'),
    });
  }

  addMetric(): void {
    this.profileForm()?.metrics.push({ value: '10+', label: 'New Metric', accentColor: '#e8a849' });
  }

  removeMetric(idx: number): void {
    this.profileForm()?.metrics.splice(idx, 1);
  }

  saveProfile(): void {
    const prof = this.profileForm();
    if (!prof) return;
    prof.marqueeItems = this.marqueeInput.split(',').map((s) => s.trim()).filter(Boolean);
    this.saving.set(true);
    this.api.updateProfile(prof).subscribe({
      next: (updated) => {
        this.saving.set(false);
        this.profileForm.set(updated);
        this.flash('All section content & profile settings saved.');
      },
      error: () => {
        this.saving.set(false);
        this.flash('Failed to update sections.');
      },
    });
  }

  // Storyboard & Craft
  saveStoryboardAct(act: StoryboardAct): void {
    this.api.updateStoryboardAct(act.id, act).subscribe({
      next: () => this.flash(`Saved Storyboard ${act.actNumber}`),
    });
  }

  addNewCraft(): void {
    this.api.createCraftItem({
      sortOrder: this.craftItems().length + 1,
      title: 'NEW DISCIPLINE',
      toolsText: 'Blender • Tooling',
      previewImageUrl: this.projects()[0]?.images[0] || '',
      previewCaption: 'New Discipline Preview',
      themeKey: 'dhaka',
    }).subscribe(() => {
      this.loadAllAdminData();
      this.flash('Craft item added.');
    });
  }

  saveCraftItem(c: CraftItem): void {
    this.api.updateCraftItem(c.id, c).subscribe(() => this.flash(`Saved "${c.title}"`));
  }

  deleteCraftItem(c: CraftItem): void {
    this.api.deleteCraftItem(c.id).subscribe(() => {
      this.loadAllAdminData();
      this.flash(`Removed "${c.title}"`);
    });
  }

  // Inbox
  toggleRead(m: ContactMessage): void {
    this.api.toggleMessageRead(m.id, !m.isRead).subscribe(() => {
      this.loadAllAdminData();
    });
  }

  deleteMessage(m: ContactMessage): void {
    this.api.deleteMessage(m.id).subscribe(() => {
      this.loadAllAdminData();
      this.flash('Inquiry deleted.');
    });
  }

  // Password Change
  submitChangePassword(): void {
    this.pwError.set('');
    this.pwSuccess.set('');
    if (!this.pwForm.currentPassword) {
      this.pwError.set('Please enter your current password.');
      return;
    }
    if (this.pwForm.newPassword.length < 8) {
      this.pwError.set('New password must be at least 8 characters long.');
      return;
    }
    if (this.pwForm.newPassword !== this.pwForm.confirmPassword) {
      this.pwError.set('New password and confirmation do not match.');
      return;
    }
    this.saving.set(true);
    this.auth.changePassword(this.pwForm.currentPassword, this.pwForm.newPassword).subscribe({
      next: (res) => {
        this.saving.set(false);
        this.pwSuccess.set(res.message);
        this.pwForm = { currentPassword: '', newPassword: '', confirmPassword: '' };
      },
      error: (err) => {
        this.saving.set(false);
        const validationErrors = err?.error?.errors
          ? Object.values(err.error.errors).flat().join(' ')
          : '';
        this.pwError.set(
          err?.error?.message || validationErrors || err?.error?.title || 'Password update failed.'
        );
      },
    });
  }
}
