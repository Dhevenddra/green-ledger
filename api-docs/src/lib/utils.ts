import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

/**
 * Fetch OpenAPI spec from the backend
 */
export async function fetchOpenAPISpec() {
    try {
        const res = await fetch('http://localhost:8000/openapi.json')
        if (!res.ok) throw new Error('Failed to fetch OpenAPI spec')
        return await res.json()
    } catch (error) {
        console.error('Error fetching OpenAPI spec:', error)
        return null
    }
}

/**
 * Get method color class
 */
export function getMethodColor(method: string): string {
    const m = method.toLowerCase()
    switch (m) {
        case 'get': return 'method-get'
        case 'post': return 'method-post'
        case 'put': return 'method-put'
        case 'patch': return 'method-patch'
        case 'delete': return 'method-delete'
        default: return 'bg-gray-100 text-gray-700'
    }
}

/**
 * Generate code snippets for an endpoint
 */
export function generateCodeSnippets(
    method: string,
    path: string,
    body?: Record<string, unknown>
) {
    const baseUrl = 'http://localhost:8000'
    const fullUrl = `${baseUrl}${path}`

    // TypeScript fetch
    const fetchCode = `const response = await fetch('${fullUrl}', {
  method: '${method.toUpperCase()}',
  headers: {
    'Content-Type': 'application/json',
  },${body ? `
  body: JSON.stringify(${JSON.stringify(body, null, 2)}),` : ''}
})

const data = await response.json()
console.log(data)`

    // TypeScript axios
    const axiosCode = `import axios from 'axios'

const { data } = await axios.${method.toLowerCase()}('${fullUrl}'${body ? `, ${JSON.stringify(body, null, 2)}` : ''})
console.log(data)`

    // Python requests
    const pythonCode = `import requests

response = requests.${method.toLowerCase()}(
    '${fullUrl}',${body ? `
    json=${JSON.stringify(body, null, 4).replace(/"/g, "'")},` : ''}
)

data = response.json()
print(data)`

    // cURL
    const curlCode = `curl -X ${method.toUpperCase()} '${fullUrl}' \\
  -H 'Content-Type: application/json'${body ? ` \\
  -d '${JSON.stringify(body)}'` : ''}`

    return { fetchCode, axiosCode, pythonCode, curlCode }
}
