// Debug and Fix Script for WASM Issues
// This script helps identify and resolve common WASM loading problems

console.log('🐛 Debug Fix Script Loading...');

// 1. Check if we're running in a secure context
function checkSecureContext() {
    console.log('🔒 Secure Context Check:');
    console.log('  - isSecureContext:', window.isSecureContext);
    console.log('  - protocol:', window.location.protocol);
    
    if (!window.isSecureContext && window.location.protocol !== 'http:') {
        console.warn('⚠️ Not in secure context - some features may not work');
    }
}

// 2. Check WASM support
function checkWasmSupport() {
    console.log('🧩 WASM Support Check:');
    console.log('  - WebAssembly:', typeof WebAssembly !== 'undefined');
    console.log('  - WebAssembly.instantiate:', typeof WebAssembly.instantiate !== 'undefined');
    console.log('  - WebAssembly.instantiateStreaming:', typeof WebAssembly.instantiateStreaming !== 'undefined');
}

// 3. Check if all files are accessible
async function checkFileAccess() {
    console.log('📁 File Access Check:');
    
    const filesToCheck = [
        './flow/flowdoc.js',
        './flow/flowdoc.wasm',
        './detect/wasm-features-detect.js',
        './detect/demostration-basic.wasm',
        './detect/demostration-simd.wasm'
    ];
    
    for (const file of filesToCheck) {
        try {
            const response = await fetch(file, { method: 'HEAD' });
            console.log(`  ✅ ${file}: ${response.status}`);
        } catch (error) {
            console.log(`  ❌ ${file}: ${error.message}`);
        }
    }
}

// 4. Check global variables state
function checkGlobalState() {
    console.log('🌐 Global State Check:');
    console.log('  - wasmModuleLoaded:', typeof window.wasmModuleLoaded !== 'undefined' ? window.wasmModuleLoaded : 'undefined');
    console.log('  - flowDocInitialized:', typeof window.flowDocInitialized !== 'undefined' ? window.flowDocInitialized : 'undefined');
    console.log('  - Module:', typeof window.Module !== 'undefined' ? 'defined' : 'undefined');
    console.log('  - config:', typeof window.config !== 'undefined' ? 'defined' : 'undefined');
}

// 5. Try to manually initialize flowdoc
async function manualFlowDocInit() {
    console.log('🔧 Manual FlowDoc Initialization:');
    
    try {
        // Import the module
        const flowdocModule = await import('./flow/flowdoc.js');
        console.log('  ✅ FlowDoc module imported');
        
        // Try to initialize
        await flowdocModule.default();
        console.log('  ✅ FlowDoc WASM initialized');
        
        // Test the function
        if (typeof flowdocModule.document_analyser === 'function') {
            console.log('  ✅ document_analyser function available');
            
            // Store globally for later use
            window.document_analyser = flowdocModule.document_analyser;
            window.flowDocInitialized = true;
            
        } else {
            console.log('  ❌ document_analyser function not available');
        }
        
    } catch (error) {
        console.error('  ❌ FlowDoc initialization failed:', error);
    }
}

// 6. Run all checks
async function runAllChecks() {
    console.log('🔍 Starting comprehensive debug check...\n');
    
    checkSecureContext();
    console.log('');
    
    checkWasmSupport();
    console.log('');
    
    await checkFileAccess();
    console.log('');
    
    checkGlobalState();
    console.log('');
    
    await manualFlowDocInit();
    console.log('');
    
    console.log('✅ Debug check complete. Check console for issues.');
}

// 7. Auto-run on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runAllChecks);
} else {
    runAllChecks();
}

// 8. Export functions for manual testing
window.debugFix = {
    checkSecureContext,
    checkWasmSupport,
    checkFileAccess,
    checkGlobalState,
    manualFlowDocInit,
    runAllChecks
};

console.log('🐛 Debug Fix Script Loaded. Use window.debugFix.runAllChecks() to run manual check.'); 