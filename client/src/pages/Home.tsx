import { useState, useEffect, useRef, useCallback } from 'react'
import ForceGraph2D from 'react-force-graph-2d'
import { Search, ChevronDown, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface FamilyMember {
  name: string
  profession: string
  bio: string
  connections: string[]
}

interface Family {
  family_name: string
  members: FamilyMember[]
}

interface GraphNode {
  id: string
  name: string
  profession: string
  bio: string
  connections: string[]
  family: string
  val: number
  color: string
  x?: number
  y?: number
}

interface GraphLink {
  source: string | GraphNode
  target: string | GraphNode
  type: string
  strength: number
  color: string
  relationship?: string
}

interface GraphData {
  nodes: GraphNode[]
  links: GraphLink[]
}

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null)
  const [graphData, setGraphData] = useState<GraphData>({ nodes: [], links: [] })
  const [filteredData, setFilteredData] = useState<GraphData>({ nodes: [], links: [] })
  const [isLoading, setIsLoading] = useState(true)
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null)
  const [selectedFamilies, setSelectedFamilies] = useState<string[]>([])
  const [selectedProfessions, setSelectedProfessions] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const [allFamilies, setAllFamilies] = useState<string[]>([])
  const [allProfessions, setAllProfessions] = useState<string[]>([])
  const graphRef = useRef<any>(null)

  // Load and process family data
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/data.json')
        const familiesData: Family[] = await response.json()

        const nodes: GraphNode[] = []
        const links: GraphLink[] = []

        const families = new Set<string>()
        const professions = new Set<string>()

        familiesData.forEach((family, familyIndex) => {
          families.add(family.family_name)
          family.members.forEach((member, memberIndex) => {
            if (member.profession && member.profession.trim()) {
              professions.add(member.profession)
            }

            const nodeId = `${familyIndex}-${memberIndex}`
            const node: GraphNode = {
              id: nodeId,
              name: member.name,
              profession: member.profession,
              bio: member.bio,
              connections: member.connections,
              family: family.family_name,
              val: 6,
              color: getNodeColor(member.profession),
              x: Math.random() * 800,
              y: Math.random() * 600
            }
            nodes.push(node)
          })
        })

        familiesData.forEach((family, familyIndex) => {
          family.members.forEach((member, memberIndex) => {
            const sourceId = `${familyIndex}-${memberIndex}`

            family.members.forEach((otherMember, otherIndex) => {
              if (memberIndex !== otherIndex) {
                const targetId = `${familyIndex}-${otherIndex}`
                links.push({
                  source: sourceId,
                  target: targetId,
                  type: 'family',
                  strength: 0.3,
                  color: '#d1d5db'
                })
              }
            })

            member.connections.forEach(connection => {
              const connectionText = connection.toLowerCase()
              nodes.forEach(node => {
                if (node.id !== sourceId && connectionText.includes(node.name.toLowerCase())) {
                  links.push({
                    source: sourceId,
                    target: node.id,
                    type: 'relationship',
                    strength: 0.8,
                    relationship: connection,
                    color: '#9ca3af'
                  })
                }
              })
            })
          })
        })

        const processedData = { nodes, links }
        setGraphData(processedData)
        setFilteredData(processedData)
        setAllFamilies(Array.from(families).sort())
        setAllProfessions(Array.from(professions).sort())
        setIsLoading(false)
      } catch (error) {
        console.error('Error loading data:', error)
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  // Filter data
  useEffect(() => {
    let filteredNodes = graphData.nodes

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filteredNodes = filteredNodes.filter(node =>
        node.name.toLowerCase().includes(searchLower) ||
        node.profession.toLowerCase().includes(searchLower) ||
        node.family.toLowerCase().includes(searchLower)
      )
    }

    if (selectedFamilies.length > 0) {
      filteredNodes = filteredNodes.filter(node =>
        selectedFamilies.includes(node.family)
      )
    }

    if (selectedProfessions.length > 0) {
      filteredNodes = filteredNodes.filter(node =>
        selectedProfessions.includes(node.profession)
      )
    }

    const filteredNodeIds = new Set(filteredNodes.map(n => n.id))
    const filteredLinks = graphData.links.filter(link => {
      const sourceId = typeof link.source === 'string' ? link.source : (link.source as GraphNode).id
      const targetId = typeof link.target === 'string' ? link.target : (link.target as GraphNode).id
      return filteredNodeIds.has(sourceId) && filteredNodeIds.has(targetId)
    })

    setFilteredData({ nodes: filteredNodes, links: filteredLinks })
  }, [searchTerm, selectedFamilies, selectedProfessions, graphData])

  const getNodeColor = (profession: string): string => {
    const professionLower = profession.toLowerCase()
    if (professionLower.includes('actor') || professionLower.includes('actress')) return '#6b7280'
    if (professionLower.includes('director')) return '#9ca3af'
    if (professionLower.includes('producer')) return '#d1d5db'
    if (professionLower.includes('singer')) return '#e5e7eb'
    if (professionLower.includes('politician')) return '#f3f4f6'
    return '#f9fafb'
  }

  const handleNodeClick = useCallback((node: GraphNode) => {
    setSelectedNode(node)
    if (graphRef.current) {
      graphRef.current.centerAt(node.x, node.y, 1000)
      graphRef.current.zoom(2, 1000)
    }
  }, [])

  const renderCustomNode = useCallback((node: GraphNode, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const radius = node.val

    if ((hoveredNode && hoveredNode.id === node.id) || (selectedNode && selectedNode.id === node.id)) {
      ctx.shadowColor = '#374151'
      ctx.shadowBlur = 10
    } else {
      ctx.shadowBlur = 0
    }

    ctx.beginPath()
    ctx.arc(node.x || 0, node.y || 0, radius, 0, 2 * Math.PI, false)
    ctx.fillStyle = node.color
    ctx.fill()

    ctx.strokeStyle = selectedNode && selectedNode.id === node.id ? '#1f2937' : '#9ca3af'
    ctx.lineWidth = selectedNode && selectedNode.id === node.id ? 2 / globalScale : 1 / globalScale
    ctx.stroke()

    ctx.shadowBlur = 0
  }, [hoveredNode, selectedNode])

  const hasActiveFilters = searchTerm || selectedFamilies.length > 0 || selectedProfessions.length > 0

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full mx-auto mb-4 animate-spin"></div>
          <p className="text-gray-600">Loading Bollywood Family Encyclopedia...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-200 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Bollywood Family Encyclopedia</h1>
          <p className="text-gray-600 text-sm">Comprehensive database of prominent Bollywood families and their interconnections</p>
        </div>
      </header>

      {/* Search Bar */}
      <div className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search families, names, or professions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-gray-300 text-gray-900 placeholder:text-gray-500"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Filters */}
        <div className="w-64 border-r border-gray-200 bg-gray-50 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Families Filter */}
            <div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center justify-between w-full text-sm font-semibold text-gray-900 hover:text-gray-600"
              >
                <span>Families ({allFamilies.length})</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
              {showFilters && (
                <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                  {allFamilies.map(family => (
                    <label key={family} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedFamilies.includes(family)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedFamilies([...selectedFamilies, family])
                          } else {
                            setSelectedFamilies(selectedFamilies.filter(f => f !== family))
                          }
                        }}
                        className="w-4 h-4 border-gray-300 rounded"
                      />
                      <span className="text-sm text-gray-700">{family}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Professions Filter */}
            <div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center justify-between w-full text-sm font-semibold text-gray-900 hover:text-gray-600"
              >
                <span>Professions ({allProfessions.length})</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
              {showFilters && (
                <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                  {allProfessions.map(profession => (
                    <label key={profession} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedProfessions.includes(profession)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedProfessions([...selectedProfessions, profession])
                          } else {
                            setSelectedProfessions(selectedProfessions.filter(p => p !== profession))
                          }
                        }}
                        className="w-4 h-4 border-gray-300 rounded"
                      />
                      <span className="text-sm text-gray-700">{profession}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Statistics */}
            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Statistics</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Families:</span>
                  <span className="font-medium text-gray-900">{allFamilies.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Members:</span>
                  <span className="font-medium text-gray-900">{graphData.nodes.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Connections:</span>
                  <span className="font-medium text-gray-900">{graphData.links.length}</span>
                </div>
                {hasActiveFilters && (
                  <>
                    <div className="flex justify-between pt-2 border-t border-gray-200">
                      <span className="text-gray-600">Filtered:</span>
                      <span className="font-medium text-gray-900">{filteredData.nodes.length}</span>
                    </div>
                    <Button
                      onClick={() => {
                        setSearchTerm('')
                        setSelectedFamilies([])
                        setSelectedProfessions([])
                      }}
                      variant="outline"
                      size="sm"
                      className="w-full mt-2"
                    >
                      Clear Filters
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Graph and Info Section */}
        <div className="flex-1 flex overflow-hidden">
          {/* Graph */}
          <div className="flex-1 bg-white border-r border-gray-200">
            <div className="h-full relative">
              <ForceGraph2D
                ref={graphRef}
                graphData={filteredData}
                nodeCanvasObject={renderCustomNode}
                linkColor={(link) => (link as GraphLink).color || '#e5e7eb'}
                linkWidth={1}
                onNodeClick={handleNodeClick}
                onNodeHover={setHoveredNode}
                backgroundColor="#ffffff"
                nodeRelSize={5}
                linkDirectionalParticles={0}
                cooldownTicks={100}
                onEngineStop={() => graphRef.current?.zoomToFit(400)}
              />
            </div>
          </div>

          {/* Info Panel */}
          <div className="w-80 border-l border-gray-200 bg-gray-50 overflow-y-auto">
            {selectedNode ? (
              <div className="p-6 space-y-6">
                <div>
                  <h2 className="text-2xl font-serif font-bold text-gray-900 mb-1">{selectedNode.name}</h2>
                  <p className="text-sm text-gray-600">{selectedNode.family}</p>
                </div>

                {selectedNode.profession && (
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Profession</h3>
                    <p className="text-sm text-gray-900">{selectedNode.profession}</p>
                  </div>
                )}

                {selectedNode.bio && (
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Biography</h3>
                    <p className="text-sm text-gray-700 leading-relaxed">{selectedNode.bio}</p>
                  </div>
                )}

                {selectedNode.connections && selectedNode.connections.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Connections</h3>
                    <div className="space-y-2">
                      {selectedNode.connections.map((connection, index) => (
                        <div key={index} className="text-sm text-gray-700 p-2 bg-white border border-gray-200 rounded">
                          {connection}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 space-y-6">
                <div>
                  <h2 className="text-xl font-serif font-bold text-gray-900 mb-3">Welcome</h2>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    This encyclopedia documents the interconnected relationships within prominent Bollywood families. Click on any node in the graph to view detailed information about family members and their connections across cinema, business, and politics.
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Node Legend</h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-gray-600 rounded-full"></div>
                      <span className="text-sm text-gray-700">Actors/Actresses</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                      <span className="text-sm text-gray-700">Directors</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                      <span className="text-sm text-gray-700">Producers</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                      <span className="text-sm text-gray-700">Singers</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                      <span className="text-sm text-gray-700">Politicians</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
