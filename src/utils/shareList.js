import { v4 as uuidv4 } from 'uuid';
import { MINT_TOOLS } from '../mint-ui/mint-config';

const MAX_TASKS = 200;
const MAX_SUBTASKS_PER_TASK = 50;
const MAX_LINK_CHARS = 4000;
const PRIORITIES = new Set(['Low', 'Medium', 'High']);
const TASKMINT_PUBLIC_URL = MINT_TOOLS.find((tool) => tool.name === 'TaskMint')?.url
    || 'https://taskmint-tools.vercel.app/';
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

function cleanString(value, maxLength) {
    return String(value ?? '').trim().slice(0, maxLength);
}

function normalizeTasks(tasks) {
    if (!Array.isArray(tasks)) return [];

    return tasks
        .slice(0, MAX_TASKS)
        .map((task) => ({
            text: cleanString(task?.text ?? task?.todo, 500),
            isCompleted: Boolean(task?.isCompleted),
            priority: PRIORITIES.has(task?.priority) ? task.priority : 'Medium',
            category: cleanString(task?.category || 'Personal', 60) || 'Personal',
            dueDate: cleanString(task?.dueDate, 20),
            createdAt: cleanString(task?.createdAt, 40) || new Date().toISOString(),
            subtasks: Array.isArray(task?.subtasks)
                ? task.subtasks
                    .slice(0, MAX_SUBTASKS_PER_TASK)
                    .map((subtask) => ({
                        text: cleanString(subtask?.text, 300),
                        isCompleted: Boolean(subtask?.isCompleted),
                    }))
                    .filter((subtask) => subtask.text)
                : [],
        }))
        .filter((task) => task.text);
}

function formatDate(value) {
    if (!value) return '';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

export function formatShareText(tasks) {
    const lines = [`TaskMint shared list — ${tasks.length} task${tasks.length === 1 ? '' : 's'}`];

    tasks.forEach((task, index) => {
        lines.push(`${index + 1}. ${task.isCompleted ? '[x]' : '[ ]'} ${task.text}`);
        const meta = [
            task.priority,
            task.category,
            task.dueDate ? `Due ${formatDate(task.dueDate)}` : '',
        ].filter(Boolean);
        if (meta.length) lines.push(`   ${meta.join(' · ')}`);
        task.subtasks.forEach((subtask) => {
            lines.push(`   ${subtask.isCompleted ? '[x]' : '[ ]'} ${subtask.text}`);
        });
    });

    lines.push('Shared from TaskMint');
    return lines.join('\n');
}

function bytesToBase64Url(bytes) {
    let binary = '';
    for (let index = 0; index < bytes.length; index += 0x8000) {
        binary += String.fromCharCode.apply(null, bytes.subarray(index, index + 0x8000));
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(value) {
    const padding = (4 - (value.length % 4)) % 4;
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padding);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
}

export function buildShareData(tasks, location = window.location) {
    const normalized = normalizeTasks(tasks);
    const encoded = bytesToBase64Url(
        new TextEncoder().encode(JSON.stringify({ v: 1, tasks: normalized }))
    );
    const hostname = String(location.hostname || '').toLowerCase();
    const usesPublicUrl = location.protocol === 'file:' || LOCAL_HOSTS.has(hostname);
    const origin = location.origin || `${location.protocol}//${location.host}`;
    const baseUrl = usesPublicUrl ? TASKMINT_PUBLIC_URL : `${origin}/`;
    const link = encoded.length <= MAX_LINK_CHARS
        ? `${baseUrl.replace(/#.*$/, '')}#share=${encoded}`
        : '';

    return {
        tasks: normalized,
        text: formatShareText(normalized),
        json: JSON.stringify(normalized, null, 2),
        link,
        encodedLength: encoded.length,
        tooLongForLink: encoded.length > MAX_LINK_CHARS,
        usesPublicUrl,
    };
}

export function parseSharedHash(hash = window.location.hash) {
    const match = /^#share=([A-Za-z0-9_-]+)$/.exec(hash || '');
    if (!match) return null;

    try {
        const payload = JSON.parse(new TextDecoder().decode(base64UrlToBytes(match[1])));
        if (payload?.v !== 1 || !Array.isArray(payload.tasks)) {
            return { error: 'This share link is not valid.' };
        }
        const tasks = normalizeTasks(payload.tasks);
        if (!tasks.length) {
            return { error: 'This share link does not contain any tasks.' };
        }
        return { tasks };
    } catch {
        return { error: 'This share link could not be read.' };
    }
}

export function clearShareHash() {
    if (window.location.hash.startsWith('#share=')) {
        window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}`);
    }
}

export function withFreshIds(tasks) {
    return (tasks || []).map((task) => ({
        ...task,
        id: uuidv4(),
        subtasks: (task.subtasks || []).map((subtask) => ({ ...subtask, id: uuidv4() })),
    }));
}

export async function copyToClipboard(text) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        }
    } catch {
        // Fall through to the textarea fallback below.
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let copied = false;
    try {
        copied = document.execCommand('copy');
    } catch {
        copied = false;
    }
    document.body.removeChild(textarea);
    return copied;
}
