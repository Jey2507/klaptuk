/**
 * Browser page translation (Chrome "Translate page", Google Translate) swaps React's text nodes
 * for its own <font> wrappers. React then calls removeChild / insertBefore with a node that is
 * no longer where it expects, the DOM throws NotFoundError and the whole app crashes.
 * Known workaround (facebook/react#11538): when the node is not a child, skip instead of throwing.
 * The translated text may go a little stale, but the page keeps working.
 */
if (typeof Node === 'function' && Node.prototype) {
  const removeChild = Node.prototype.removeChild
  Node.prototype.removeChild = function (child) {
    if (child.parentNode !== this) return child
    return removeChild.call(this, child)
  }

  const insertBefore = Node.prototype.insertBefore
  Node.prototype.insertBefore = function (newNode, referenceNode) {
    if (referenceNode && referenceNode.parentNode !== this) return newNode
    return insertBefore.call(this, newNode, referenceNode)
  }
}
